export class Component {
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
}

export class FinalRootComponent extends Component {
    finalConstructor() {
        const event = new CustomEvent("allComponentsMounted");
        document.dispatchEvent(event);
    }
}

export class EmptyComponent extends Component {
    template() {
        return ``
    }
}