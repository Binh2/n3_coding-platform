import { SimpleState, ObjState, ArrayObjState, range } from "./direct/state.js";
import { Component, FinalRootComponent, EmptyComponent } from "./direct/component.js";

if (typeof serverData !== 'undefined') {
    class Parent extends FinalRootComponent {
        constructor(containerElement, props) {
            super(containerElement, props)
            this.state = new SimpleState(containerElement, 1, ['.js-counter__span', '.js-child__count']);
            
            // props.children(this.childSlot(), {}) 
            
            // new Child(this.childSlot(), {});
            new Users(this.childSlot(), {})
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

    const users = [
        { name: "Jericho", email: "jericho@gmail.com"},
        { name: "Iron man", email: "ironman@gmail.com"},
        serverData
    ]

    class Users extends Component {
        constructor(containerElement, props) {
            super(containerElement, props);
            
            this.state = new ArrayObjState(containerElement, users, 
                // [".users__user--0--name", ".users__user--0--email", ".users__user--1--name", ".users__user--1--email"]
                [...range(0, users.length).map(i => `.users__user--${i}--name`),
                    ...range(0, users.length).map(i => `.users__user--${i}--email`)])
                // this.state._initElements()
                // this.state._updateDOM()
        }
        template() {
            return range(0, users.length).map(i =>
                `
                <div>
                <p>Name: <span class="users__user--${i}--name"></span></p>
                <p>Email: <span class="users__user--${i}--email"></span></p>
                </div>    
                `
            ).join('')
        }
    }


    console.log(serverData)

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
            // children: (containerElement, props) => new Child(containerElement, props)
        })
        
    }) 
}