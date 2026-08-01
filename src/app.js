import { EmptyComponent, FinalRootComponent } from "./direct/component";

class App extends FinalRootComponent {
    constructor(containerElement, props = { children: (parentElement) => new EmptyComponent(parentElement, {}) }) {
        super(containerElement, props);

        props.children(containerElement.querySelector('.app__children'))

        this.finalConstructor();
        return this;        
    }
    template() {
        return `<div class="app__children">
        
        </div>`
    }
}
export function createApp(children) {
    return new App(document.querySelector('.root'), { children })
}
