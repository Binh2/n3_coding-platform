import { SimpleState, ObjState } from "./state";


class Component {
    constructor(containerElement, props) {
        this.containerElement = containerElement;
        containerElement.innerHTML = this.template();

        this.props = props;

        return this;
    }
    template() {
        throw new Error("Every component need to implement template function")
    }
    childSlot() {
        return this.containerElement.querySelector('.js-children-slot')
    }
}

class EmptyComponent extends Component {
    template() {
        return ``
    }
}

class Parent extends Component {
    constructor(containerElement, props = { children: EmptyComponent }) {
        super(containerElement, props)
        
        this.state = new SimpleState(containerElement, 1, ['.js-counter__span', '.js-child__count']);

        containerElement.querySelector('button').addEventListener('click', function() {
            this.state.update((state) => {return state + 1})
        }.bind(this))
        
        return this;
    }

    template() {
        return `
            <div class="counter">Counter: <span class="js-counter__span"></span></div>
            <button>Decrement</button>
            <div class="js-children-slot counter"></div>
        `
    }
}
class Child extends Component {
    // constructor()
    template() {
        // this.props.count
        return `<div>Child count: <span class=".js-child__count"></span></div>`
    }
}

// class Counter extends Component {
//     constructor(containerElement, props) {
//         super(containerElement, props)
        
//         this.state = new ObjState(containerElement, {count: 2}, ['.js-counter__span--count']);

//         containerElement.querySelector('button').addEventListener('click', function() {
//             this.state.update((state) => {return {count: state.count+1}})
//         }.bind(this))
        
//         return this;
//     }

//     template() {
//         return `
//             <div class="counter">Counter: <span class="js-counter__span--count"></span></div>
//             <button>Decrement</button>
//             <div class="js-children-slot counter"></div>
//         `
//     }
// }

document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('.root')
    // let counter = new Counter(root, {})
    // counter = new Counter(counter.childSlot(), {})
    // counter = new Counter(counter.childSlot(), {})
    // counter = new Counter(counter.childSlot(), {})
    // counter = new Counter(counter.childSlot(), {})
    let parent = new Parent(root, {})
    // let child = new Child(parent.childSlot(), {})

})
