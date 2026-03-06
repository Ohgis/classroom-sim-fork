"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/lib/generators/classroom.ts
var classroom_exports = {};
__export(classroom_exports, {
  generateClassroom: () => generateClassroom,
  randomId: () => randomId,
  randomPick: () => randomPick
});
module.exports = __toCommonJS(classroom_exports);

// src/lib/generators/dynamics.ts
var ClassroomDynamics = class {
  /**
   * 仮想学級の人間関係シミュレータの初期化
   * 
   * @param numStudents クラスの生徒数 (N)
   * @param numObjects 趣味や価値観など、対象物の数 (M)
   * @param alpha 価値観の一致が人間関係に与える影響度（重み）
   * @param beta 同調圧力（他者の人間関係）が与える影響度（重み）
   */
  constructor(numStudents, numObjects, alpha = 0.05, beta = 0.1) {
    this.numStudents = numStudents;
    this.numObjects = numObjects;
    this.alpha = alpha;
    this.beta = beta;
    this.R = Array.from({ length: numStudents }, () => Array(numStudents).fill(0));
    for (let i = 0; i < numStudents; i++) {
      for (let j = 0; j < numStudents; j++) {
        if (i !== j) {
          this.R[i][j] = Math.random() - 0.5;
        }
      }
    }
    for (let i = 0; i < numStudents; i++) {
      for (let j = 0; j < numStudents; j++) {
        const avg = (this.R[i][j] + this.R[j][i]) / 2;
        this.R[i][j] = avg;
        this.R[j][i] = avg;
      }
    }
    this.A = Array.from({ length: numStudents }, () => Array(numObjects).fill(0));
    for (let i = 0; i < numStudents; i++) {
      for (let j = 0; j < numObjects; j++) {
        this.A[i][j] = Math.random() * 2 - 1;
      }
    }
  }
  /**
   * 構造的均衡理論（P-O-Xモデル）に基づく人間関係の自動更新を1ステップ進める
   */
  updateRelationships() {
    const N = this.numStudents;
    const M = this.numObjects;
    const C = Array.from({ length: N }, () => Array(N).fill(0));
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        let sum = 0;
        for (let k = 0; k < M; k++) {
          sum += this.A[i][k] * this.A[j][k];
        }
        C[i][j] = sum;
      }
    }
    const S = Array.from({ length: N }, () => Array(N).fill(0));
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        let sum = 0;
        for (let k = 0; k < N; k++) {
          sum += this.R[i][k] * this.R[k][j];
        }
        S[i][j] = sum;
      }
    }
    const R_new = Array.from({ length: N }, () => Array(N).fill(0));
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        if (i === j) {
          R_new[i][j] = 0;
        } else {
          const val = this.R[i][j] + this.alpha * C[i][j] + this.beta * S[i][j];
          R_new[i][j] = Math.tanh(val);
        }
      }
    }
    this.R = R_new;
    return this.R;
  }
};

// src/lib/generators/classroom.ts
var lastNames = [
  "\u4F50\u85E4",
  "\u9234\u6728",
  "\u9AD8\u6A4B",
  "\u7530\u4E2D",
  "\u4F0A\u85E4",
  "\u6E21\u8FBA",
  "\u5C71\u672C",
  "\u4E2D\u6751",
  "\u5C0F\u6797",
  "\u52A0\u85E4",
  "\u5409\u7530",
  "\u5C71\u7530",
  "\u677E\u672C",
  "\u4E95\u4E0A",
  "\u6728\u6751",
  "\u6797",
  "\u658E\u85E4",
  "\u6E05\u6C34",
  "\u5C71\u5D0E",
  "\u963F\u90E8",
  "\u68EE",
  "\u6C60\u7530",
  "\u6A4B\u672C",
  "\u5C71\u53E3",
  "\u77F3\u5DDD",
  "\u524D\u7530",
  "\u85E4\u7530",
  "\u5C0F\u5DDD",
  "\u5CA1\u7530",
  "\u5F8C\u85E4",
  "\u9577\u8C37\u5DDD",
  "\u6751\u4E0A",
  "\u8FD1\u85E4",
  "\u77F3\u4E95",
  "\u5742\u672C",
  "\u9060\u85E4",
  "\u9752\u6728",
  "\u85E4\u4E95",
  "\u897F\u6751",
  "\u798F\u7530"
];
var firstNamesMale = [
  "\u5927\u7FD4",
  "\u84EE",
  "\u98AF\u592A",
  "\u967D\u592A",
  "\u60A0\u771F",
  "\u6E4A",
  "\u671D\u967D",
  "\u84BC",
  "\u6A39",
  "\u60A0\u4EBA",
  "\u7FD4",
  "\u9678",
  "\u65B0",
  "\u7D50\u7FD4",
  "\u6D77\u7FD4",
  "\u594F\u592A",
  "\u98AF",
  "\u5927\u548C",
  "\u6674",
  "\u745B\u592A"
];
var firstNamesFemale = [
  "\u967D\u83DC",
  "\u51DB",
  "\u8A69",
  "\u7D50\u83DC",
  "\u674F",
  "\u82BD\u4F9D",
  "\u7D50\u8863",
  "\u54B2\u826F",
  "\u8389\u5B50",
  "\u7D50\u6708",
  "\u3055\u304F\u3089",
  "\u7F8E\u6708",
  "\u82B1",
  "\u7434\u97F3",
  "\u5F69\u82B1",
  "\u5FC3\u6625",
  "\u3072\u306A\u305F",
  "\u7F8E\u54B2",
  "\u611B\u8389",
  "\u674F\u5948"
];
function gradeKey(schoolType, grade) {
  return `${schoolType}-${grade}`;
}
var gradeDataMap = {
  "\u5C0F\u5B66\u6821-1": {
    academicStrengths: ["\u56FD\u8A9E", "\u7B97\u6570", "\u751F\u6D3B", "\u4F53\u80B2", "\u97F3\u697D", "\u56F3\u5DE5", "\u7279\u306B\u306A\u3057"],
    skills: ["\u304B\u3051\u3063\u3053", "\u304A\u7D75\u63CF\u304D", "\u97F3\u697D", "\u5DE5\u4F5C", "\u866B\u3068\u308A", "\u30C0\u30F3\u30B9", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u5916\u904A\u3073", "\u304A\u7D75\u63CF\u304D", "\u30D6\u30ED\u30C3\u30AF\u904A\u3073", "\u30B2\u30FC\u30E0", "\u866B\u3068\u308A", "\u6298\u308A\u7D19", "\u306C\u308A\u3048", "\u306A\u308F\u3068\u3073", "\u304A\u307E\u307E\u3054\u3068", "\u30C6\u30EC\u30D3"],
    relationshipModifiers: { friendshipMultiplier: 1.3, conflictMultiplier: 0.6, isolationMultiplier: 0.5, aidMultiplier: 0.8 }
  },
  "\u5C0F\u5B66\u6821-2": {
    academicStrengths: ["\u56FD\u8A9E", "\u7B97\u6570", "\u751F\u6D3B", "\u4F53\u80B2", "\u97F3\u697D", "\u56F3\u5DE5", "\u7279\u306B\u306A\u3057"],
    skills: ["\u304B\u3051\u3063\u3053", "\u304A\u7D75\u63CF\u304D", "\u97F3\u697D", "\u5DE5\u4F5C", "\u8AAD\u66F8", "\u30C0\u30F3\u30B9", "\u8A08\u7B97", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u5916\u904A\u3073", "\u304A\u7D75\u63CF\u304D", "\u30B2\u30FC\u30E0", "\u8AAD\u66F8", "\u306A\u308F\u3068\u3073", "\u6298\u308A\u7D19", "\u30C9\u30C3\u30B8\u30DC\u30FC\u30EB", "\u9B3C\u3054\u3063\u3053", "\u30C6\u30EC\u30D3", "\u30DE\u30F3\u30AC"],
    relationshipModifiers: { friendshipMultiplier: 1.2, conflictMultiplier: 0.7, isolationMultiplier: 0.5, aidMultiplier: 0.9 }
  },
  "\u5C0F\u5B66\u6821-3": {
    academicStrengths: ["\u56FD\u8A9E", "\u7B97\u6570", "\u7406\u79D1", "\u793E\u4F1A", "\u4F53\u80B2", "\u97F3\u697D", "\u56F3\u5DE5", "\u7279\u306B\u306A\u3057"],
    skills: ["\u904B\u52D5", "\u97F3\u697D", "\u7D75\u3092\u63CF\u304F", "\u5DE5\u4F5C", "\u8AAD\u66F8", "\u8A71\u3057\u5408\u3044", "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u30B5\u30C3\u30AB\u30FC", "\u91CE\u7403", "\u30C9\u30C3\u30B8\u30DC\u30FC\u30EB", "\u30B2\u30FC\u30E0", "\u30DE\u30F3\u30AC", "\u8AAD\u66F8", "\u7FD2\u3044\u4E8B", "\u5916\u904A\u3073", "\u30D0\u30B9\u30B1", "\u306A\u308F\u3068\u3073"],
    relationshipModifiers: { friendshipMultiplier: 1.1, conflictMultiplier: 1.2, isolationMultiplier: 0.8, aidMultiplier: 1 }
  },
  "\u5C0F\u5B66\u6821-4": {
    academicStrengths: ["\u56FD\u8A9E", "\u7B97\u6570", "\u7406\u79D1", "\u793E\u4F1A", "\u4F53\u80B2", "\u97F3\u697D", "\u56F3\u5DE5", "\u7279\u306B\u306A\u3057"],
    skills: ["\u904B\u52D5", "\u97F3\u697D", "\u82B8\u8853", "\u8AAD\u66F8", "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7", "\u8A71\u3057\u5408\u3044", "\u5DE5\u4F5C", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u30B5\u30C3\u30AB\u30FC", "\u91CE\u7403", "\u30D0\u30B9\u30B1", "\u30B2\u30FC\u30E0", "\u30DE\u30F3\u30AC", "\u8AAD\u66F8", "\u7FD2\u3044\u4E8B", "\u6C34\u6CF3", "\u30A2\u30CB\u30E1", "\u30C0\u30F3\u30B9"],
    relationshipModifiers: { friendshipMultiplier: 1, conflictMultiplier: 1.3, isolationMultiplier: 0.9, aidMultiplier: 1 }
  },
  "\u5C0F\u5B66\u6821-5": {
    academicStrengths: ["\u56FD\u8A9E", "\u7B97\u6570", "\u7406\u79D1", "\u793E\u4F1A", "\u4F53\u80B2", "\u5BB6\u5EAD\u79D1", "\u82F1\u8A9E", "\u97F3\u697D", "\u56F3\u5DE5", "\u7279\u306B\u306A\u3057"],
    skills: ["\u904B\u52D5", "\u97F3\u697D", "\u82B8\u8853", "\u8AAD\u66F8", "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7", "\u8A71\u3057\u5408\u3044", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0", "\u6599\u7406", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u30B5\u30C3\u30AB\u30FC", "\u91CE\u7403", "\u30D0\u30B9\u30B1", "\u6C34\u6CF3", "\u30B2\u30FC\u30E0", "\u30DE\u30F3\u30AC", "\u8AAD\u66F8", "YouTube", "\u30A2\u30CB\u30E1", "\u30C0\u30F3\u30B9", "\u97F3\u697D\u9451\u8CDE", "\u6599\u7406"],
    relationshipModifiers: { friendshipMultiplier: 0.9, conflictMultiplier: 1.1, isolationMultiplier: 1.2, aidMultiplier: 1.1 }
  },
  "\u5C0F\u5B66\u6821-6": {
    academicStrengths: ["\u56FD\u8A9E", "\u7B97\u6570", "\u7406\u79D1", "\u793E\u4F1A", "\u4F53\u80B2", "\u5BB6\u5EAD\u79D1", "\u82F1\u8A9E", "\u97F3\u697D", "\u56F3\u5DE5", "\u7279\u306B\u306A\u3057"],
    skills: ["\u904B\u52D5", "\u97F3\u697D", "\u82B8\u8853", "\u8AAD\u66F8", "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7", "\u8A71\u3057\u5408\u3044", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0", "\u6599\u7406", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u30B5\u30C3\u30AB\u30FC", "\u91CE\u7403", "\u30D0\u30B9\u30B1", "\u6C34\u6CF3", "\u30B2\u30FC\u30E0", "\u30DE\u30F3\u30AC", "\u8AAD\u66F8", "YouTube", "\u30A2\u30CB\u30E1", "\u30C0\u30F3\u30B9", "\u97F3\u697D\u9451\u8CDE", "SNS", "\u6599\u7406"],
    relationshipModifiers: { friendshipMultiplier: 0.85, conflictMultiplier: 1.1, isolationMultiplier: 1.3, aidMultiplier: 1.1 }
  },
  "\u4E2D\u5B66\u6821-1": {
    academicStrengths: ["\u56FD\u8A9E", "\u6570\u5B66", "\u82F1\u8A9E", "\u7406\u79D1", "\u793E\u4F1A", "\u4F53\u80B2", "\u6280\u8853\u30FB\u5BB6\u5EAD", "\u97F3\u697D", "\u7F8E\u8853", "\u7279\u306B\u306A\u3057"],
    skills: ["\u904B\u52D5", "\u97F3\u697D", "\u82B8\u8853", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0", "\u8AAD\u66F8", "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7", "\u8A71\u3057\u5408\u3044", "\u6599\u7406", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u90E8\u6D3B\u52D5", "\u30B2\u30FC\u30E0", "\u30DE\u30F3\u30AC", "SNS", "YouTube", "\u30A2\u30CB\u30E1", "\u97F3\u697D\u9451\u8CDE", "\u30C0\u30F3\u30B9", "\u8AAD\u66F8", "\u52D5\u753B\u7DE8\u96C6", "\u30B5\u30C3\u30AB\u30FC", "\u30D0\u30B9\u30B1", "\u6599\u7406"],
    relationshipModifiers: { friendshipMultiplier: 0.9, conflictMultiplier: 1, isolationMultiplier: 1.4, aidMultiplier: 1 }
  },
  "\u4E2D\u5B66\u6821-2": {
    academicStrengths: ["\u56FD\u8A9E", "\u6570\u5B66", "\u82F1\u8A9E", "\u7406\u79D1", "\u793E\u4F1A", "\u4F53\u80B2", "\u6280\u8853\u30FB\u5BB6\u5EAD", "\u97F3\u697D", "\u7F8E\u8853", "\u7279\u306B\u306A\u3057"],
    skills: ["\u904B\u52D5", "\u97F3\u697D", "\u82B8\u8853", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0", "\u8AAD\u66F8", "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7", "\u8A71\u3057\u5408\u3044", "\u6599\u7406", "\u52D5\u753B\u7DE8\u96C6", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u90E8\u6D3B\u52D5", "\u30B2\u30FC\u30E0", "\u30DE\u30F3\u30AC", "SNS", "YouTube", "\u30A2\u30CB\u30E1", "\u97F3\u697D\u9451\u8CDE", "\u30C0\u30F3\u30B9", "\u8AAD\u66F8", "\u52D5\u753B\u7DE8\u96C6", "\u304A\u3057\u3083\u308C", "\u6599\u7406", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0"],
    relationshipModifiers: { friendshipMultiplier: 0.8, conflictMultiplier: 1.4, isolationMultiplier: 1.3, aidMultiplier: 0.9 }
  },
  "\u4E2D\u5B66\u6821-3": {
    academicStrengths: ["\u56FD\u8A9E", "\u6570\u5B66", "\u82F1\u8A9E", "\u7406\u79D1", "\u793E\u4F1A", "\u4F53\u80B2", "\u6280\u8853\u30FB\u5BB6\u5EAD", "\u97F3\u697D", "\u7F8E\u8853", "\u7279\u306B\u306A\u3057"],
    skills: ["\u904B\u52D5", "\u97F3\u697D", "\u82B8\u8853", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0", "\u8AAD\u66F8", "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7", "\u8A71\u3057\u5408\u3044", "\u6599\u7406", "\u52D5\u753B\u7DE8\u96C6", "\u7279\u306B\u306A\u3057"],
    hobbies: ["\u52C9\u5F37", "\u30B2\u30FC\u30E0", "\u30DE\u30F3\u30AC", "SNS", "YouTube", "\u30A2\u30CB\u30E1", "\u97F3\u697D\u9451\u8CDE", "\u8AAD\u66F8", "\u90E8\u6D3B\u52D5", "\u304A\u3057\u3083\u308C", "\u6599\u7406", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0"],
    relationshipModifiers: { friendshipMultiplier: 0.9, conflictMultiplier: 1, isolationMultiplier: 1.1, aidMultiplier: 1.2 }
  }
};
var devTraits = ["\u306A\u3057", "\u591A\u52D5\u50BE\u5411", "\u4E0D\u6CE8\u610F\u50BE\u5411", "\u3053\u3060\u308F\u308A", "\u8074\u899A\u904E\u654F", "\u66F8\u5B57\u56F0\u96E3", "\u8AAD\u307F\u306E\u56F0\u96E3"];
function makeGradeLabel(schoolType, grade) {
  return schoolType === "\u5C0F\u5B66\u6821" ? `\u5C0F${grade}` : `\u4E2D${grade}`;
}
function randomId() {
  return Math.random().toString(36).substring(2, 9);
}
function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
function randomEngagement(base, variance) {
  return clamp(Math.round(base + (Math.random() - 0.5) * 2 * variance), 1, 5);
}
function getSpecificLesson(schoolType, grade, academicStrength, skill) {
  const isHighGrade = schoolType === "\u4E2D\u5B66\u6821" || schoolType === "\u5C0F\u5B66\u6821" && grade >= 4;
  const sportsKeywords = ["\u4F53\u80B2", "\u304B\u3051\u3063\u3053", "\u30C0\u30F3\u30B9", "\u904B\u52D5", "\u30B5\u30C3\u30AB\u30FC", "\u91CE\u7403", "\u30D0\u30B9\u30B1", "\u6C34\u6CF3"];
  const cultureKeywords = ["\u56F3\u5DE5", "\u7F8E\u8853", "\u97F3\u697D", "\u304A\u7D75\u63CF\u304D", "\u82B8\u8853", "\u5DE5\u4F5C"];
  const academicKeywords = ["\u56FD\u8A9E", "\u7B97\u6570", "\u6570\u5B66", "\u7406\u79D1", "\u82F1\u8A9E", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0", "\u8A08\u7B97", "\u52C9\u5F37", "\u793E\u4F1A"];
  const isSporty = sportsKeywords.includes(academicStrength) || sportsKeywords.includes(skill);
  const isCulture = cultureKeywords.includes(academicStrength) || cultureKeywords.includes(skill);
  const isAcademic = academicKeywords.includes(academicStrength) || academicKeywords.includes(skill);
  const candidates = [];
  if (isSporty) {
    candidates.push("\u6C34\u6CF3", "\u4F53\u64CD", "\u7A7A\u624B", "\u5263\u9053", "\u30B5\u30C3\u30AB\u30FC\u30AF\u30E9\u30D6", "\u30DF\u30CB\u30D0\u30B9");
    if (isHighGrade) candidates.push("\u30C6\u30CB\u30B9", "\u30C0\u30F3\u30B9\u6559\u5BA4", "\u9678\u4E0A\u30AF\u30E9\u30D6");
  }
  if (isCulture) {
    candidates.push("\u30D4\u30A2\u30CE", "\u30A8\u30EC\u30AF\u30C8\u30FC\u30F3", "\u7D75\u753B\u6559\u5BA4", "\u7FD2\u5B57", "\u66F8\u9053");
    if (isHighGrade) candidates.push("\u30D0\u30A4\u30AA\u30EA\u30F3", "\u30AE\u30BF\u30FC");
  }
  if (isAcademic) {
    candidates.push("\u516C\u6587", "\u5B66\u7FD2\u587E", "\u82F1\u4F1A\u8A71", "\u305D\u308D\u3070\u3093", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0\u6559\u5BA4");
  }
  if (candidates.length === 0) {
    candidates.push("\u6C34\u6CF3", "\u30D4\u30A2\u30CE", "\u7FD2\u5B57", "\u82F1\u4F1A\u8A71", "\u305D\u308D\u3070\u3093");
  }
  if (schoolType === "\u4E2D\u5B66\u6821") {
    candidates.push("\u5B66\u7FD2\u587E", "\u5B66\u7FD2\u587E", "\u9032\u5B66\u587E", "\u30AA\u30F3\u30E9\u30A4\u30F3\u82F1\u4F1A\u8A71");
  } else if (isHighGrade) {
    candidates.push("\u5B66\u7FD2\u587E", "\u9032\u5B66\u587E");
  }
  return randomPick(candidates);
}
var classroomProfiles = {
  "\u6A19\u6E96\u7684\u306A\u30AF\u30E9\u30B9": {
    engagementBase: { emotional: 3, behavioral: 3, cognitive: 3, social: 3 },
    engagementVariance: 1.5,
    devTraitRate: 0.1,
    friendshipsPerStudent: 3,
    aidsPerStudent: 0.4,
    conflictsPerStudent: 0.35,
    targetIsolationRate: 0.05,
    absentRate: 0,
    nurseRate: 0
  },
  "\u843D\u3061\u7740\u3044\u305F\u30AF\u30E9\u30B9": {
    engagementBase: { emotional: 4.5, behavioral: 4.5, cognitive: 4, social: 4.5 },
    engagementVariance: 0.8,
    devTraitRate: 0.05,
    friendshipsPerStudent: 3.8,
    aidsPerStudent: 0.7,
    conflictsPerStudent: 0.15,
    targetIsolationRate: 0.02,
    absentRate: 0,
    nurseRate: 0
  },
  "\u5C11\u3057\u6163\u308C\u3066\u3044\u308B\u5B66\u7D1A": {
    engagementBase: { emotional: 3.5, behavioral: 3, cognitive: 3, social: 3.5 },
    engagementVariance: 1.2,
    devTraitRate: 0.1,
    friendshipsPerStudent: 2.6,
    aidsPerStudent: 0.3,
    conflictsPerStudent: 0.5,
    targetIsolationRate: 0.07,
    absentRate: 0,
    nurseRate: 0.03
  },
  "\u8352\u308C\u59CB\u3081\u306E\u5B66\u7D1A": {
    engagementBase: { emotional: 2.5, behavioral: 1.8, cognitive: 2, social: 2.5 },
    engagementVariance: 1.5,
    devTraitRate: 0.15,
    friendshipsPerStudent: 1.8,
    aidsPerStudent: 0.15,
    conflictsPerStudent: 1,
    targetIsolationRate: 0.12,
    absentRate: 0.03,
    nurseRate: 0.06
  },
  "\u5B64\u7ACB\u50BE\u5411\u306E\u5B50\u304C\u3044\u308B\u5B66\u7D1A": {
    engagementBase: { emotional: 3, behavioral: 3, cognitive: 3, social: 2 },
    engagementVariance: 1.5,
    devTraitRate: 0.12,
    friendshipsPerStudent: 2.4,
    aidsPerStudent: 0.35,
    conflictsPerStudent: 0.35,
    targetIsolationRate: 0.15,
    absentRate: 0,
    nurseRate: 0.03
  },
  "\u4E0D\u767B\u6821\u306E\u5B50\u304C\u3044\u308B\u5B66\u7D1A": {
    engagementBase: { emotional: 3, behavioral: 3, cognitive: 3, social: 3 },
    engagementVariance: 1.5,
    devTraitRate: 0.1,
    friendshipsPerStudent: 2.4,
    aidsPerStudent: 0.3,
    conflictsPerStudent: 0.45,
    targetIsolationRate: 0.1,
    absentRate: 0.06,
    nurseRate: 0.06
  },
  "\u66B4\u529B\u304C\u8D77\u304D\u3066\u3044\u308B\u5B66\u7D1A": {
    engagementBase: { emotional: 2, behavioral: 1.5, cognitive: 2, social: 2 },
    engagementVariance: 1.8,
    devTraitRate: 0.15,
    friendshipsPerStudent: 1.5,
    aidsPerStudent: 0.1,
    conflictsPerStudent: 1.5,
    targetIsolationRate: 0.15,
    absentRate: 0.05,
    nurseRate: 0.08
  },
  "\u5668\u7269\u7834\u640D\u304C\u591A\u3044\u5B66\u7D1A": {
    engagementBase: { emotional: 2.2, behavioral: 1.5, cognitive: 2, social: 2.5 },
    engagementVariance: 1.6,
    devTraitRate: 0.15,
    friendshipsPerStudent: 1.8,
    aidsPerStudent: 0.15,
    conflictsPerStudent: 0.8,
    targetIsolationRate: 0.1,
    absentRate: 0.04,
    nurseRate: 0.05
  }
};
function generateStudent(profile, index, schoolType, grade, usedLastNames) {
  const isMale = Math.random() > 0.5;
  const firstName = isMale ? randomPick(firstNamesMale) : randomPick(firstNamesFemale);
  let availableLastNames = lastNames.filter((name) => !usedLastNames.has(name));
  if (availableLastNames.length === 0) {
    availableLastNames = lastNames;
  }
  const lastName = randomPick(availableLastNames);
  usedLastNames.add(lastName);
  const hasTrait = Math.random() < profile.devTraitRate;
  let attendanceStatus = "\u901A\u5E38";
  const r = Math.random();
  if (r < profile.absentRate) {
    attendanceStatus = "\u4E0D\u767B\u6821";
  } else if (r < profile.absentRate + profile.nurseRate) {
    attendanceStatus = "\u4FDD\u5065\u5BA4";
  }
  const gData = gradeDataMap[gradeKey(schoolType, grade)];
  let availableSkills = [...gData.skills];
  if (attendanceStatus !== "\u901A\u5E38") {
    availableSkills = availableSkills.filter((s) => s !== "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7" && s !== "\u8A71\u3057\u5408\u3044");
    if (availableSkills.length === 0) {
      availableSkills = ["\u7279\u306B\u306A\u3057"];
    }
  }
  const academicStrength = randomPick(gData.academicStrengths);
  const skill = randomPick(availableSkills);
  let hobby = randomPick(gData.hobbies);
  if (hobby === "\u7FD2\u3044\u4E8B") {
    hobby = getSpecificLesson(schoolType, grade, academicStrength, skill);
  }
  const developmentalTrait = hasTrait ? randomPick(devTraits.filter((t) => t !== "\u306A\u3057")) : "\u306A\u3057";
  const availableWeak = gData.academicStrengths.filter((s) => s !== academicStrength && s !== "\u7279\u306B\u306A\u3057");
  const weakSubject = Math.random() < 0.2 || availableWeak.length === 0 ? "\u7279\u306B\u306A\u3057" : randomPick(availableWeak);
  const afterSchoolOptions = schoolType === "\u4E2D\u5B66\u6821" || schoolType === "\u5C0F\u5B66\u6821" && grade >= 5 ? ["\u5B66\u7FD2\u587E\u30FB\u9032\u5B66\u587E", "\u5BB6\u3067\u30B2\u30FC\u30E0\u30FBSNS", "\u30B9\u30DE\u30DB\u3067\u52D5\u753B\u8996\u8074", "\u53CB\u9054\u3068\u904A\u3076", "\u7FD2\u3044\u4E8B", "\u4E00\u4EBA\u3067\u7559\u5B88\u756A", "\u90E8\u6D3B\u52D5\u3067\u9045\u3044"] : ["\u5916\u904A\u3073", "\u5BB6\u3067\u30B2\u30FC\u30E0\u30FB\u52D5\u753B", "\u7FD2\u3044\u4E8B", "\u53CB\u9054\u3068\u904A\u3076", "\u5B66\u7AE5\u4FDD\u80B2", "\u4E00\u4EBA\u3067\u7559\u5B88\u756A"];
  const afterSchoolActivity = randomPick(afterSchoolOptions);
  const familyOptions = ["\u4E00\u822C\u7684\u306A\u5BB6\u5EAD", "\u4E00\u822C\u7684\u306A\u5BB6\u5EAD", "\u5171\u50CD\u304D\u3067\u591A\u5FD9", "\u5171\u50CD\u304D\u3067\u591A\u5FD9", "\u6559\u80B2\u71B1\u5FC3\uFF08\u904E\u5E72\u6E09\uFF09", "\u5B66\u6821\u306B\u5BFE\u3057\u3066\u3084\u3084\u4E0D\u4FE1\u611F", "\u653E\u4EFB\u4E3B\u7FA9", "\u4E00\u4EBA\u89AA\u5BB6\u5EAD"];
  const familyEnvironment = randomPick(familyOptions);
  let clubActivity = "\u7279\u306B\u306A\u3057";
  if (schoolType === "\u4E2D\u5B66\u6821") {
    clubActivity = randomPick(["\u904B\u52D5\u90E8\uFF08\u30EC\u30AE\u30E5\u30E9\u30FC\u5C64\uFF09", "\u904B\u52D5\u90E8\uFF08\u63A7\u3048\u5C64\uFF09", "\u6587\u5316\u90E8", "\u5E30\u5B85\u90E8"]);
  } else if (grade >= 4) {
    clubActivity = randomPick(["\u5730\u57DF\u306E\u30B9\u30DD\u30FC\u30C4\u5C11\u5E74\u56E3", "\u59D4\u54E1\u4F1A\u6D3B\u52D5\u306B\u71B1\u5FC3", "\u7279\u306B\u306A\u3057"]);
  }
  const dreamOptions = ["YouTuber\u30FB\u914D\u4FE1\u8005", "\u30D7\u30ED\u30B2\u30FC\u30DE\u30FC", "\u30B9\u30DD\u30FC\u30C4\u9078\u624B", "\u4FDD\u80B2\u58EB", "\u516C\u52D9\u54E1", "IT\u30A8\u30F3\u30B8\u30CB\u30A2", "\u533B\u5E2B\u30FB\u770B\u8B77\u5E2B", "\u30AF\u30EA\u30A8\u30A4\u30BF\u30FC", "\u307E\u3060\u6C7A\u307E\u3063\u3066\u3044\u306A\u3044", "\u7279\u306B\u306A\u3057"];
  const futureDream = randomPick(dreamOptions);
  let baseEmotional = profile.engagementBase.emotional;
  let baseBehavioral = profile.engagementBase.behavioral;
  let baseCognitive = profile.engagementBase.cognitive;
  let baseSocial = profile.engagementBase.social;
  let variance = profile.engagementVariance;
  if (developmentalTrait !== "\u306A\u3057") {
    variance += 0.5;
  }
  const sportsKeywords = ["\u4F53\u80B2", "\u304B\u3051\u3063\u3053", "\u30C0\u30F3\u30B9", "\u904B\u52D5", "\u30B5\u30C3\u30AB\u30FC", "\u91CE\u7403", "\u30D0\u30B9\u30B1", "\u6C34\u6CF3", "\u5916\u904A\u3073", "\u9B3C\u3054\u3063\u3053", "\u30C9\u30C3\u30B8\u30DC\u30FC\u30EB", "\u90E8\u6D3B\u52D5", "\u904B\u52D5\u90E8"];
  const cultureKeywords = ["\u8AAD\u66F8", "\u304A\u7D75\u63CF\u304D", "\u5DE5\u4F5C", "\u97F3\u697D", "\u82B8\u8853", "\u30D7\u30ED\u30B0\u30E9\u30DF\u30F3\u30B0", "\u52D5\u753B\u7DE8\u96C6", "\u6599\u7406", "\u52C9\u5F37", "\u7B97\u6570", "\u6570\u5B66", "\u7406\u79D1", "\u56F3\u5DE5", "\u7F8E\u8853", "\u6587\u5316\u90E8"];
  const socialKeywords = ["\u8A71\u3057\u5408\u3044", "\u30EA\u30FC\u30C0\u30FC\u30B7\u30C3\u30D7", "SNS"];
  const hasSports = sportsKeywords.includes(academicStrength) || sportsKeywords.includes(skill) || sportsKeywords.includes(hobby) || sportsKeywords.includes(clubActivity);
  const hasCulture = cultureKeywords.includes(academicStrength) || cultureKeywords.includes(skill) || cultureKeywords.includes(hobby) || cultureKeywords.includes(clubActivity);
  const hasSocial = socialKeywords.includes(academicStrength) || socialKeywords.includes(skill) || socialKeywords.includes(hobby) || afterSchoolActivity.includes("SNS");
  if (hasSports) {
    baseBehavioral += 0.5;
    baseSocial += 0.3;
  }
  if (hasCulture) {
    baseCognitive += 0.5;
    baseBehavioral -= 0.2;
  }
  if (hasSocial) {
    baseSocial += 0.8;
    baseCognitive += 0.2;
  }
  if (attendanceStatus === "\u4E0D\u767B\u6821") {
    baseBehavioral = Math.min(baseBehavioral, 1.5);
    baseSocial = Math.min(baseSocial, 1.5);
    baseEmotional = Math.max(1, baseEmotional - 1);
  } else if (attendanceStatus === "\u4FDD\u5065\u5BA4") {
    baseSocial = Math.min(baseSocial, 2.5);
    baseEmotional = Math.max(1, baseEmotional - 1.5);
  }
  const isSporty = sportsKeywords.includes(academicStrength) || sportsKeywords.includes(skill) || sportsKeywords.includes(hobby) || sportsKeywords.includes(clubActivity);
  const isCulture = cultureKeywords.includes(academicStrength) || cultureKeywords.includes(skill) || cultureKeywords.includes(hobby) || cultureKeywords.includes(clubActivity);
  const traits = {
    openness: isCulture ? clamp(Math.round(3 + Math.random() * 2), 1, 5) : clamp(Math.round(1 + Math.random() * 4), 1, 5),
    conscientiousness: clamp(Math.round(1 + Math.random() * 4), 1, 5),
    extraversion: isSporty ? clamp(Math.round(3 + Math.random() * 2), 1, 5) : clamp(Math.round(1 + Math.random() * 4), 1, 5),
    agreeableness: clamp(Math.round(1 + Math.random() * 4), 1, 5),
    neuroticism: hasTrait ? clamp(Math.round(3 + Math.random() * 2), 1, 5) : clamp(Math.round(1 + Math.random() * 4), 1, 5),
    attachmentStyle: "\u5B89\u5B9A\u578B",
    schoolCaste: "2\u8ECD\uFF08\u4E2D\u9593\u5C64\uFF09",
    fixedRelationshipDesire: 3,
    innerSharingDesire: 3
  };
  if (baseEmotional <= 2 || attendanceStatus !== "\u901A\u5E38") {
    const styles = ["\u4E0D\u5B89\u30FB\u3068\u3089\u308F\u308C\u578B", "\u56DE\u907F\u30FB\u62D2\u7D76\u578B", "\u6050\u308C\u30FB\u672A\u89E3\u6C7A\u578B"];
    traits.attachmentStyle = randomPick(styles);
  } else {
    if (Math.random() > 0.8) {
      const styles = ["\u4E0D\u5B89\u30FB\u3068\u3089\u308F\u308C\u578B", "\u56DE\u907F\u30FB\u62D2\u7D76\u578B", "\u6050\u308C\u30FB\u672A\u89E3\u6C7A\u578B"];
      traits.attachmentStyle = randomPick(styles);
    }
  }
  let casteScore = traits.extraversion * 2 + (isSporty ? 2 : 0) + (traits.conscientiousness > 3 ? 1 : 0);
  if (developmentalTrait !== "\u306A\u3057") {
    casteScore -= 2;
  }
  if (traits.attachmentStyle !== "\u5B89\u5B9A\u578B") {
    casteScore -= 3;
  }
  if (attendanceStatus !== "\u901A\u5E38") {
    traits.schoolCaste = "3\u8ECD\uFF08\u76EE\u7ACB\u305F\u306A\u3044\u5C64\uFF09";
  } else if (casteScore >= 9) {
    traits.schoolCaste = "1\u8ECD\uFF08\u30EA\u30FC\u30C0\u30FC\u30FB\u4EBA\u6C17\u8005\uFF09";
  } else if (casteScore < 5) {
    traits.schoolCaste = "3\u8ECD\uFF08\u76EE\u7ACB\u305F\u306A\u3044\u5C64\uFF09";
  } else {
    traits.schoolCaste = "2\u8ECD\uFF08\u4E2D\u9593\u5C64\uFF09";
  }
  const isHighGrade = schoolType === "\u4E2D\u5B66\u6821" || schoolType === "\u5C0F\u5B66\u6821" && grade >= 6;
  if (!isHighGrade) {
    traits.fixedRelationshipDesire = clamp(Math.round(4 + Math.random() * 1), 1, 5);
    traits.innerSharingDesire = clamp(Math.round(2 + Math.random() * 2), 1, 5);
  } else {
    traits.fixedRelationshipDesire = clamp(Math.round(2 + Math.random() * 2), 1, 5);
    traits.innerSharingDesire = clamp(Math.round(4 + Math.random() * 1), 1, 5);
  }
  let finalSocial = randomEngagement(baseSocial, variance);
  let finalEmotional = randomEngagement(baseEmotional, variance);
  let finalBehavioral = randomEngagement(baseBehavioral, variance);
  let finalCognitive = randomEngagement(baseCognitive, variance);
  if (hasSocial && attendanceStatus === "\u901A\u5E38") {
    finalSocial = Math.max(4, finalSocial);
    finalEmotional = Math.max(3, finalEmotional);
    finalBehavioral = Math.max(3, finalBehavioral);
    finalCognitive = Math.max(3, finalCognitive);
  }
  return {
    id: `student-${index}-${randomId()}`,
    name: `${lastName} ${firstName}`,
    gradeLabel: makeGradeLabel(schoolType, grade),
    academicStrength,
    weakSubject,
    skill,
    hobby,
    afterSchoolActivity,
    familyEnvironment,
    clubActivity,
    futureDream,
    developmentalTrait,
    attendanceStatus,
    engagement: {
      emotional: finalEmotional,
      behavioral: finalBehavioral,
      cognitive: finalCognitive,
      social: finalSocial
    },
    traits
  };
}
function generateRelationships(students, profile, schoolType, grade) {
  const relationships = [];
  const n = students.length;
  const gData = gradeDataMap[gradeKey(schoolType, grade)];
  const mods = gData.relationshipModifiers;
  const targetFriendships = Math.round(profile.friendshipsPerStudent * mods.friendshipMultiplier * n / 2);
  const targetAids = Math.round(profile.aidsPerStudent * mods.aidMultiplier * n / 2);
  const targetConflicts = Math.round(profile.conflictsPerStudent * mods.conflictMultiplier * n / 2);
  const targetIsolation = Math.max(0, Math.round(profile.targetIsolationRate * mods.isolationMultiplier * n));
  const isHighPeerPressure = profile.conflictsPerStudent > 0.5 || grade >= 4;
  const betaValue = isHighPeerPressure ? 0.15 : 0.1;
  const dynamics = new ClassroomDynamics(n, 10, 0.05, betaValue);
  for (let day = 0; day < 30; day++) {
    dynamics.updateRelationships();
  }
  const R = dynamics.R;
  const pairScores = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      pairScores.push({ sourceId: students[i].id, targetId: students[j].id, score: R[i][j] });
    }
  }
  pairScores.sort((a, b) => b.score - a.score);
  const isolationCandidates = [...students].sort((a, b) => {
    let scoreA = (a.attendanceStatus === "\u4E0D\u767B\u6821" ? 100 : a.attendanceStatus === "\u4FDD\u5065\u5BA4" ? 50 : 0) + (5 - a.engagement.social);
    let scoreB = (b.attendanceStatus === "\u4E0D\u767B\u6821" ? 100 : b.attendanceStatus === "\u4FDD\u5065\u5BA4" ? 50 : 0) + (5 - b.engagement.social);
    if (a.traits) {
      if (a.traits.schoolCaste.includes("3\u8ECD")) scoreA += 20;
      if (a.traits.attachmentStyle !== "\u5B89\u5B9A\u578B") scoreA += 10;
    }
    if (b.traits) {
      if (b.traits.schoolCaste.includes("3\u8ECD")) scoreB += 20;
      if (b.traits.attachmentStyle !== "\u5B89\u5B9A\u578B") scoreB += 10;
    }
    return scoreB - scoreA;
  });
  const isolatedSet = /* @__PURE__ */ new Set();
  for (let i = 0; i < Math.min(targetIsolation, isolationCandidates.length); i++) {
    isolatedSet.add(isolationCandidates[i].id);
  }
  const usedPairKeys = /* @__PURE__ */ new Set();
  let friendCount = 0;
  for (const pair of pairScores) {
    if (friendCount >= targetFriendships) break;
    if (isolatedSet.has(pair.sourceId) || isolatedSet.has(pair.targetId)) continue;
    const key = `${pair.sourceId}-${pair.targetId}`;
    const unifiedKey = pair.sourceId < pair.targetId ? `${pair.sourceId}-${pair.targetId}` : `${pair.targetId}-${pair.sourceId}`;
    if (!usedPairKeys.has(unifiedKey)) {
      usedPairKeys.add(unifiedKey);
      relationships.push({ sourceId: pair.sourceId, targetId: pair.targetId, type: "Friendship" });
      friendCount++;
    }
  }
  const maxAidAttempts = targetAids * 20;
  let aidAttempts = 0;
  let aidCount = 0;
  const availableForAid = students.filter((s) => !isolatedSet.has(s.id));
  while (aidCount < targetAids && aidAttempts < maxAidAttempts && availableForAid.length > 0) {
    aidAttempts++;
    const source = availableForAid[Math.floor(Math.random() * availableForAid.length)];
    const target = students[Math.floor(Math.random() * students.length)];
    if (source.id === target.id) continue;
    if (isolatedSet.has(target.id) && Math.random() < 0.8) continue;
    const isReliable = source.engagement.social >= 3 && source.traits?.attachmentStyle === "\u5B89\u5B9A\u578B" && !source.traits?.schoolCaste.includes("3\u8ECD");
    if (!isReliable && Math.random() < 0.7) continue;
    const key = source.id < target.id ? `${source.id}-${target.id}` : `${target.id}-${source.id}`;
    if (usedPairKeys.has(key)) continue;
    usedPairKeys.add(key);
    relationships.push({ sourceId: source.id, targetId: target.id, type: "Aid" });
    aidCount++;
  }
  let conflictCount = 0;
  for (let i = pairScores.length - 1; i >= 0; i--) {
    if (conflictCount >= targetConflicts) break;
    const pair = pairScores[i];
    if ((isolatedSet.has(pair.sourceId) || isolatedSet.has(pair.targetId)) && Math.random() < 0.5) continue;
    const unifiedKey = pair.sourceId < pair.targetId ? `${pair.sourceId}-${pair.targetId}` : `${pair.targetId}-${pair.sourceId}`;
    if (!usedPairKeys.has(unifiedKey)) {
      usedPairKeys.add(unifiedKey);
      relationships.push({ sourceId: pair.sourceId, targetId: pair.targetId, type: "Conflict" });
      conflictCount++;
    }
  }
  const connectedIds = /* @__PURE__ */ new Set();
  relationships.forEach((r) => {
    if (r.type === "Friendship" || r.type === "Aid") {
      connectedIds.add(r.sourceId);
      connectedIds.add(r.targetId);
    }
  });
  const isolatedStudentIds = students.filter((s) => !connectedIds.has(s.id)).map((s) => s.id);
  return { relationships, isolatedStudentIds };
}
function generateClassroom(type, studentCount, schoolType, grade) {
  const profile = classroomProfiles[type];
  const students = [];
  const usedLastNames = /* @__PURE__ */ new Set();
  for (let i = 0; i < studentCount; i++) {
    students.push(generateStudent(profile, i, schoolType, grade, usedLastNames));
  }
  const { relationships, isolatedStudentIds } = generateRelationships(students, profile, schoolType, grade);
  return {
    id: `class-${randomId()}`,
    schoolType,
    grade,
    type,
    studentCount,
    students,
    relationships,
    isolatedStudentIds
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  generateClassroom,
  randomId,
  randomPick
});
