/**
 * @module content/snippets
 * Short, static, real-code examples shown in lessons. Illustrative only:
 * they are not part of the app and are never run. Each is under 12 lines.
 */

export const SNIPPETS = {
  sequential: {
    python: `name = input("What is your name? ")
print("Hello", name)
age = int(input("How old are you? "))
print("Next year you will be", age + 1)`,
    javascript: `// A sequential program: it stops and waits for each answer in turn
const name = prompt("What is your name?");
alert("Hello " + name);`,
  },
  clickHandler: {
    javascript: `const button = document.querySelector("#go");
button.addEventListener("click", function () {
  console.log("You clicked!");
});`,
    python: `import tkinter as tk

def say_hello():
    print("You clicked!")

window = tk.Tk()
tk.Button(window, text="Go", command=say_hello).pack()
window.mainloop()`,
    csharp: `private void GoButton_Click(object sender, EventArgs e)
{
    MessageBox.Show("You clicked!");
}

// in the form's constructor:
goButton.Click += GoButton_Click;`,
  },
  sources: {
    javascript: `document.addEventListener("keydown", (event) => console.log("key", event.key));
window.addEventListener("resize", () => console.log("window resized"));
setTimeout(() => console.log("two seconds later"), 2000);
document.addEventListener("score", () => console.log("custom message"));`,
  },
  passFunction: {
    javascript: `function sayHello() {
  console.log("Hello");
}

button.addEventListener("click", sayHello);   // right: pass the function
button.addEventListener("click", sayHello()); // wrong: calls it now, once`,
    python: `def say_hello():
    print("Hello")

tk.Button(window, text="Go", command=say_hello)    # right
tk.Button(window, text="Go", command=say_hello())  # wrong: runs straight away`,
  },
  eventData: {
    javascript: `slider.addEventListener("input", function (event) {
  console.log("new value:", event.target.value);
});

document.addEventListener("keydown", function (event) {
  console.log("you pressed", event.key);
});`,
    python: `def on_key(event):
    print("you pressed", event.keysym)

window.bind("<Key>", on_key)`,
  },
  queue: {
    javascript: `console.log("1: start");
setTimeout(() => console.log("3: timer"), 0);
button.addEventListener("click", () => console.log("click"));
console.log("2: end of the script");
// prints 1, 2, then 3. The timer waits in the queue
// until the running code has finished.`,
  },
  state: {
    javascript: `let count = 0;   // lives outside the handler, so it is remembered

button.addEventListener("click", function () {
  count = count + 1;
  label.textContent = count;
});`,
    python: `count = 0

def on_click():
    global count
    count = count + 1
    label.config(text=str(count))`,
  },
  twoHandlers: {
    javascript: `button.addEventListener("click", () => console.log("first"));
button.addEventListener("click", () => console.log("second"));
// One click prints "first" then "second":
// handlers run in the order they were added.`,
  },
  timers: {
    javascript: `const id = setInterval(function () {
  console.log("tick");
}, 1000);                       // every 1000 ms

setTimeout(function () {
  clearInterval(id);            // stop ticking after 5 seconds
}, 5000);`,
    python: `def tick():
    print("tick")
    window.after(1000, tick)    # ask to be called again in 1 s

window.after(1000, tick)`,
  },
  blocking: {
    javascript: `button.addEventListener("click", function () {
  const end = Date.now() + 3000;
  while (Date.now() < end) { }   // busy for 3 seconds: the page freezes
  label.textContent = "done";
});`,
    javascriptFixed: `button.addEventListener("click", function () {
  label.textContent = "working...";
  setTimeout(function () {         // come back later instead
    label.textContent = "done";
  }, 3000);
});`,
  },
  messages: {
    javascript: `// sender: does not know who is listening
document.dispatchEvent(new CustomEvent("game-over"));

// receivers: each one is independent
document.addEventListener("game-over", () => showMessage("Game over"));
document.addEventListener("game-over", () => playSound("buzz"));`,
  },
  debugging: {
    javascript: `button.addEventListener("click", function (event) {
  console.log("click handler ran", event);  // is it running at all?
  console.log("score is", score);           // what is the state?
});`,
  },
};
