package org.example

import java.util.UUID

class UserAccount (
    val ID: String = UUID.randomUUID().toString(),
    var Nickname: String,
    var FullName: String,
    val DOB: String) {
}