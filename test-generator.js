"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var classroom_1 = require("./src/lib/generators/classroom");
try {
    console.log("Starting generation...");
    var c = (0, classroom_1.generateClassroom)('標準的なクラス', 30, '小学校', 4);
    console.log("Success:", c.students.length);
}
catch (e) {
    console.error("Error:", e);
}
