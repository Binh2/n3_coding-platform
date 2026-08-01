// let icount = 0;
// function renderItalicCount() {
    
//     return `
//     <i>Count: ${icount}</i>
//     <button onclick="decrement()">Decrement</button>
//     `
// }
// function decrement() {
//     icount -= 1
//     document.querySelector('.italic').innerHTML = renderItalicCount()
// }
// document.querySelector('.italic').innerHTML = renderItalicCount()

let c = {
    count: 0,
    countText: function() {return `Count: ${this.count}`},
    decrement() {
        this.count -= 1;
        console.log(this.count)
        this.update()
    },
    update() {
        console.log(this.countText())
        document.querySelector('i').innerHTML = this.countText()
    },
    return() {
        return `
        <i>${this.countText()}</i>
        <button onclick="c.decrement()">Decrement</button>
        `
    }
}
// const global = {}

function outer() {
    outer.count = 1;
    outer.countText = () => `Count: ${outer.count}`
    outer.decrement = () => {
        outer.count -= 1
        outer.update()
    }
    outer.update = () => {
        document.querySelector('i').textContent = outer.countText()
    }
    return  `
        <i>${outer.countText()}</i>
        <button onclick="outer.decrement()">Decrement</button>
        `
    
}

// const i = outer()
// document.querySelector('.italic').innerHTML = c.return();
document.querySelector('.italic').innerHTML = outer();
