package org.example

import com.google.gson.JsonParser
import kotlin.test.*

class PrototypeTest {
    private fun call(path: String, json: String) = action(path, JsonParser.parseString(json).asJsonObject)

    @Test fun accounts() {
        val a = account(" Ant ", "student.mahidol.ac.th")
        assertEquals("Ant", a.Nickname)
        assertNotEquals(a.ID, account("Ant", "dome.tu.ac.th").ID)
        assertFails { account("Ant", "fake.dome.tu.ac.th") }
        assertFails { account(" ", "dome.tu.ac.th") }
    }

    @Test fun eligibleTeams() {
        assertEquals(2, team("computing", listOf(1, 2)).size)
        assertFails { team("computing", listOf(1)) }
        assertFails { team("business", listOf(1, 1)) }
        assertFails { team("science", listOf(1, 2)) }
        assertFails { team("science", listOf(4, 99)) }
    }

    @Test fun matches() {
        assertEquals(2, (call("matches", """{"topics":["Technology","Music","Travel"]}""") as List<*>).first())
    }

    @Test fun bangkokSchedule() {
        val data = """{"field":"computing","ids":[1,2],"title":"Test","when":"2100-01-01T07:00"}"""
        assertEquals(mapOf("start" to 4102444800000L), call("schedule", data))
        assertFails { call("schedule", data.replace("2100", "2000")) }
    }

    @Test fun outcomes() {
        val ok = """{"field":"business","ids":[1,3],"issue":"none"}"""
        assertEquals(mapOf("status" to "Completed"), call("finish", ok))
        for (issue in listOf("technical", "conduct"))
            assertEquals(mapOf("status" to "Flagged"), call("finish", ok.replace("none", issue)))
    }
}
