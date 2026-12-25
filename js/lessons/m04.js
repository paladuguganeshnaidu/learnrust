export default {
  id: "m04",
  title: "Ownership",
  lessons: [{
    id: "move-and-copy",
    title: "Move and copy",
    minutes: 10,
    why: "A program must know who is responsible for a value. That rule lets Rust free memory safely without a garbage collector.",
    blocks: [
      {
        type: "text",
        html: "<p>A <code>String</code> can own text stored on the heap. When you assign that string to a new name, Rust moves ownership instead of making a second copy automatically.</p>"
      },
      {
        type: "visual",
        kind: "memory",
        code: "let first = String::from(\"hi\");\nlet second = first;",
        steps: [
          {
            line: 1,
            note: "first owns the String value.",
            stack: [{ name: "first", points: "heap-1" }],
            heap: [{ id: "heap-1", value: "\"hi\"" }]
          },
          {
            line: 2,
            note: "Ownership moves to second. first is no longer usable.",
            stack: [{ name: "first", moved: true }, { name: "second", points: "heap-1" }],
            heap: [{ id: "heap-1", value: "\"hi\"" }]
          }
        ]
      },
      {
        type: "text",
        html: "<p>A <strong>move</strong> transfers the right to use and clean up a value. A small fixed-size value such as <code>i32</code> usually implements <code>Copy</code>, so assignment gives the new name its own value while leaving the old name usable.</p><p>Call <code>clone()</code> when you really want a separate heap-backed string. Cloning can take time and memory because it duplicates the text.</p>"
      },
      {
        type: "run",
        id: "copy-integers",
        label: "Run: copied integer values",
        code: "fn main() {\n    let first = 5;\n    let second = first;\n    println!(\"first={first}, second={second}\");\n}"
      },
      {
        type: "quiz",
        id: "predict-copy",
        question: "Why can this program use `first` after `let second = first;`?",
        options: [
          "The integer value is copied.",
          "Rust cloned every value automatically.",
          "The compiler ignores the first name."
        ],
        answer: 0,
        explain: "A small integer such as i32 implements Copy, so both names can be used."
      },
      {
        type: "broken",
        id: "moved-string-error",
        label: "Break it: use a moved String",
        code: "fn main() {\n    let first = String::from(\"hi\");\n    let second = first;\n    println!(\"first={first}, second={second}\");\n}",
        errorCode: "E0382",
        explain: "The assignment moved the String into second. Printing first afterward tries to use a value that first no longer owns."
      }
    ],
    exercises: [{
      id: "m04-move-1",
      prompt: "Change the function so it returns two independently owned copies of the text.",
      starter: "pub fn pair() -> (String, String) {\n    let first = String::from(\"hi\");\n    let second = first;\n    (first, second)\n}",
      tests: "#[cfg(test)]\nmod tests {\n    use super::pair;\n\n    #[test]\n    fn returns_two_strings() {\n        assert_eq!(pair(), (String::from(\"hi\"), String::from(\"hi\")));\n    }\n}",
      hints: [
        "After the assignment, which variable still owns the original String?",
        "Create a second owned value before returning both names."
      ],
      solution: "pub fn pair() -> (String, String) {\n    let first = String::from(\"hi\");\n    let second = first.clone();\n    (first, second)\n}"
    }],
    recap: [
      "A move transfers ownership; the old binding cannot use the moved value.",
      "Small Copy values such as i32 remain usable after assignment.",
      "clone() makes a separate owned String and may allocate and copy data."
    ]
  }]
};
