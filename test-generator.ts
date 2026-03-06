import { generateClassroom } from './src/lib/generators/classroom';
try {
  console.log("Starting generation...");
  const c = generateClassroom('標準的なクラス', 30, '小学校', 4);
  console.log("Success:", c.students.length);
} catch (e) {
  console.error("Error:", e);
}
