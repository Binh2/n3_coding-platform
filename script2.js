console.log('scriptjs')
class BigCounter {
    constructor(containerElement, props) {
        this.state = {
            count: 0,
        }
        containerElement.innerHTML = this.template()
        this.containerElement = containerElement

        // containerElement.querySelector('.small-counter').innerHTML = 
        new props.children(containerElement.querySelector('.small-counter'), {})


        containerElement.querySelector('button').addEventListener('click', function() {
            this.decrement()
        }.bind(this))

        return containerElement.querySelector('.small-counter')
    }
    decrement() {
        this.state.count -= 1
        console.log(this.state.count)
        this.update()
    }
    update() {
        document.querySelector('.counter').textContent = `Big counter: ${this.state.count}`
    }

    template() {
        return `
            <div class="counter">Big counter: ${this.state.count}</div>
            <button>Decrement</button>
            <div class="small-counter"></div>
        `
    }
}

class Counter {
    constructor(containerElement, props) {
        this.state = {

            count: 0,
        }
        this.containerElement = containerElement;
        containerElement.innerHTML = this.template()


        containerElement.querySelector('button').addEventListener('click', function() {
            this.decrement()
        }.bind(this))
    }
    decrement() {
        this.state.count -= 1
        console.log(this.state.count)
        this.update()
    }
    update() {
        this.containerElement.querySelector('.counter').textContent = `Counter: ${this.state.count}`
    }

    template() {
        return `
            <div class="counter">Counter: ${this.state.count}</div>
            <button>Decrement</button>
        `
    }
}

const root = document.querySelector('.root')
let bigCounter = new BigCounter(root, { children: Counter })
// console.log(bigCounter)
// let counter = new Counter(bigCounter, {})

class CountState {
    constructor(initalState, subscribers = []) {
        this._state = initalState;
        this._subscribers = subscribers;
        return this;
    }
    get() {
        return this._state
    }
    set(newState) {
        this._state = newState;
    }
    update(updateFunction) {
        updateFunction(this._state)
    }
    getStateAsString() {
        return this._state;
    }
    updateDOM() {
        this._subscribers.array.forEach(sub => { 
            document.querySelector(sub).textContent = this.getStateAsString()
        });
    }
}