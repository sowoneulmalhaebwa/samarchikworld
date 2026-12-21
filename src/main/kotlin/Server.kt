package org.example

import com.google.gson.Gson
import com.google.gson.JsonObject
import com.sun.net.httpserver.HttpExchange
import com.sun.net.httpserver.HttpServer
import java.net.InetSocketAddress
import java.time.Instant
import java.time.LocalDateTime
import java.time.ZoneId

private val gson = Gson()
private val bangkok = ZoneId.of("Asia/Bangkok")
private fun asset(path: String) = UserAccount::class.java.getResourceAsStream("/web/$path")
    ?.use { it.readBytes() }

data class Peer(val id: Int, val school: String, val country: String, val topics: List<String>, val fields: List<String>)
private val peers by lazy {
    val json = checkNotNull(asset("data.js")).decodeToString().substringAfter("const peers = ").substringBefore("];") + "]"
    gson.fromJson(json, com.google.gson.JsonArray::class.java).map { element ->
        val p = element.asJsonObject
        Peer(p.get("id").asInt, p.str("school"), p.str("country"),
            p.getAsJsonArray("topics").map { it.asString },
            p.getAsJsonArray("fields").map { it.asString })
    }
}

fun team(field: String, ids: List<Int>): List<Peer> {
    val students = ids.map { id -> peers.single { it.id == id && field in it.fields && it.country != "Thailand" } }
    require(students.size >= 2 && students.distinctBy { it.school }.size == ids.size)
    return students
}

fun account(name: String, domain: String): UserAccount {
    require(domain in setOf("student.mahidol.ac.th", "dome.tu.ac.th"))
    require(name.trim().length in 1..28)
    // The demo never asks students for legal names, birth dates or credentials.
    return UserAccount(Nickname = name.trim(), FullName = "", DOB = "")
}

private fun JsonObject.str(key: String) = get(key).asString
private fun JsonObject.ids() = getAsJsonArray("ids").map { it.asInt }

fun action(path: String, data: JsonObject): Any = when (path) {
    "account" -> {
        val user = account(data.str("name"), data.str("domain"))
        mapOf("id" to user.ID, "name" to user.Nickname)
    }
    "matches" -> {
        val topics = data.getAsJsonArray("topics").map { it.asString }.toSet()
        peers.sortedByDescending { it.topics.count(topics::contains) }.map { it.id }
    }
    "schedule" -> {
        team(data.str("field"), data.ids())
        val start = LocalDateTime.parse(data.str("when")).atZone(bangkok).toInstant()
        require(start > Instant.now() && data.str("title").trim().length in 1..72)
        mapOf("start" to start.toEpochMilli())
    }
    "finish" -> {
        team(data.str("field"), data.ids())
        val issue = data.str("issue")
        require(issue in setOf("none", "technical", "conduct"))
        mapOf("status" to if (issue == "none") "Completed" else "Flagged")
    }
    else -> error("Unknown action")
}

private fun HttpExchange.reply(code: Int, type: String, bytes: ByteArray) {
    responseHeaders.set("Content-Type", type)
    responseHeaders.set("X-Content-Type-Options", "nosniff")
    responseHeaders.set("Cache-Control", "no-store")
    sendResponseHeaders(code, bytes.size.toLong())
    responseBody.use { it.write(bytes) }
}

private val types = mapOf("html" to "text/html", "js" to "text/javascript", "css" to "text/css",
    "png" to "image/png", "ttf" to "font/ttf", "txt" to "text/plain")

fun main() {
    val port = System.getenv("PORT")?.toInt() ?: 8382
    val server = HttpServer.create(InetSocketAddress("127.0.0.1", port), 0)
    server.createContext("/") { exchange ->
        exchange.use { x ->
            val path = x.requestURI.path.removePrefix("/").ifEmpty { "index.html" }
            if (x.requestMethod == "POST" && path.startsWith("api/") &&
                x.requestHeaders.getFirst("Content-Type") == "application/json") {
                val result = runCatching {
                    val body = x.requestBody.readNBytes(8193)
                    require(body.size <= 8192)
                    val input = gson.fromJson(body.decodeToString(), JsonObject::class.java)
                    gson.toJson(action(path.removePrefix("api/"), input))
                }
                x.reply(if (result.isSuccess) 200 else 400, "application/json",
                    result.getOrDefault("""{"error":"Check the demo inputs."}""").toByteArray())
            } else {
                val type = types[path.substringAfterLast(".")]
                val bytes = if (x.requestMethod == "GET" && type != null &&
                    path.matches(Regex("(assets/)?[a-zA-Z0-9-]+[.][a-z]+"))) asset(path) else null
                if (bytes == null) x.reply(404, "text/plain", "Not found".toByteArray())
                else x.reply(200, checkNotNull(type), bytes)
            }
        }
    }
    server.start()
    println("Samarchik World is running at http://127.0.0.1:$port/")
}
