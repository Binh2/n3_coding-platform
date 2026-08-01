import { SimpleState, ObjState } from "./state.js";


class Component {
    constructor(containerElement, props) {
        this.containerElement = containerElement;
        containerElement.innerHTML = this.template();
        this.props = props;
        this.bindEvents();

        return this;
    }
    bindEvents() {

    }
    template() {
        throw new Error("Every component need to implement template function")
    }
    childSlot() {
        return this.containerElement.querySelector('.js-children-slot')
    }
    
}

class FinalRootComponent extends Component {
    finalConstructor() {
        const event = new CustomEvent("allComponentsMounted");
        document.dispatchEvent(event);
    }
}

class EmptyComponent extends Component {
    template() {
        return ``
    }
}

class Parent extends FinalRootComponent {
    constructor(containerElement, props = { children: EmptyComponent }) {
        super(containerElement, props)
        this.state = new SimpleState(containerElement, 1, ['.js-counter__span', '.js-child__count']);

        props.children(this.childSlot(), {}) 

        this.finalConstructor();
        return this;
    }
    bindEvents() {
        this.containerElement.querySelector('button').addEventListener('click', function() {
            this.state.update((state) => {return state + 1})
        }.bind(this))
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
        return `<div>Child count: <span class="js-child__count"></span></div>`
    }
}

let parent
let a = 5
const abc = 5;
document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('.root')
    // let counter = new Counter(root, {})
    // counter = new Counter(counter.childSlot(), {})
    // counter = new Counter(counter.childSlot(), {})
    // counter = new Counter(counter.childSlot(), {})
    // counter = new Counter(counter.childSlot(), {})
    // parent = new Parent(root, {})
    // let child = new Child(parent.childSlot(), {})
    // parent.state._initElements()

    parent = new Parent(root, {
        children: (containerElement, props) => new Child(containerElement, props)
    })

})
