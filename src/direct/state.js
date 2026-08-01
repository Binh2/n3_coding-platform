// const elementsCantBeFoundWarning = 

class State {
    constructor(containerElement, initalState, subscribers = []) {
        this._containerElement = containerElement
        this._state = initalState;
        this._subscribers = subscribers;
        this._needToInitElements = true;
        this._onChangeEventHandlers = []
    }
    get() {
        return this._state
    }
    set(newState) {
        this._state = newState;
        this._updateDOM();
    }
    update(updateFunction) {
        const newState = updateFunction(this._state)
        this._state = newState;
        this._updateDOM();
    }
    addOnChangeEventListener(onChangeFunction) {
        this._onChangeEventHandlers.push(onChangeFunction)
    }
    removeOnChangeEventListener(onChangeFunction) {
        this._onChangeEventHandlers = this._onChangeEventHandlers.filter(fn => fn == onChangeFunction);
    }
    _runOnChangeEventHandlers() {
        this._onChangeEventHandlers.forEach((handler) => {
            handler();
        })
    }
}

// Works for normal state like numbers, array, string, bool, but not object,
// because the updateDOM doesn't update based on key and value
//
// Subscribers query selector need to be unique
//
// This is an optimized example the document.querySelector is not run every time to updateDOM
// To disable it, add more code
export class SimpleState extends State {
    constructor(containerElement, initalState, subscribers = []) {
        super(containerElement, initalState, subscribers)
        document.addEventListener('allComponentsMounted', function(evt) {
            this._updateDOM()
        }.bind(this), { once: true })
        return this;
    }
    _initElements() {
        this._needToInitElements = false;
        this._subscriberElements = [];
        this._subscribers.forEach(sub => {
            const el = this._containerElement.querySelector(sub);
            if (el) this._subscriberElements.push(el)
            else {
                // this._needToInitElements = true;
                console.warn(`In SimpleState: Element ${sub} can't be found ${this._needToInitElements || "(Mess with optimization)"}`);
            }
        })
    }
    _getStateAsString() {
        return this._state;
    }
    _updateDOM() {
        if (this._needToInitElements) this._initElements();
        this._subscriberElements.forEach(el => { 
            el.textContent = this._getStateAsString()
        });
        this._runOnChangeEventHandlers()
    }
}


// Works for objects only, but not for array of objects,
// because of updateDOM
//
// Subscribers query selector need to be unique
// Subscribers query selector uses the BEM naming convention but with a twist
// parent-container__the-element--the-key-in-the-object
//
// This is an optimized example the document.querySelector is not run every time to updateDOM
// To disable it, add more code
export class ObjState extends State {
    constructor(containerElement, initalState, subscribers = []) {
        super(containerElement, initalState, subscribers)
        document.addEventListener('allComponentsMounted', function(evt) {
            this._updateDOM()
        }.bind(this), { once: true })
        return this;
    }
    _initElements() {
        this._needToInitElements = false;
        this._subscriberElements = {};
        this._subscribers.forEach(sub => {
            const el = this._containerElement.querySelector(sub);
            if (el) this._subscriberElements[sub] = el
            else {
                // this._needToInitElements = true;
                console.warn(`In ObjState: Element ${sub} can't be found ${this._needToInitElements || "(Mess with optimization)"}`);
            }
        });
    }
    _getStateAsString(key) {
        return this._state[key];
    }
    _updateDOM() {
        if (this._needToInitElements) this._initElements();
        this._subscribers.forEach(sub => { 
            this._subscriberElements[sub].textContent = this._getStateAsString(sub.split('--')[1])
        });
        this._runOnChangeEventHandlers()
    }
}


// Works for objects only, but not for array of objects,
// because of updateDOM
//
// Subscribers query selector need to be unique
// Subscribers query selector uses the BEM naming convention but with a twist
// parent-container__the-element--the-index-in-array--the-key-in-the-object
// Example: parent-container__the-element--0--the-key-in-the-object
//
// This is an optimized example the document.querySelector is not run every time to updateDOM
// To disable it, add more code
export class ArrayObjState extends State {
    constructor(containerElement, initalState, subscribers = []) {
        super(containerElement, initalState, subscribers)
        document.addEventListener('allComponentsMounted', function(evt) {
            this._updateDOM()
        }.bind(this), { once: true })
        return this;
    }
    _initElements() {
        this._needToInitElements = false;
        this._subscriberElements = {};
        this._subscribers.forEach(sub => {
            const index = sub.split('--')[1];
            const key = sub.split('--')[2];
            const el = this._containerElement.querySelector(sub);
            if (el) {
                if (!this._subscriberElements[index]) this._subscriberElements[index] = {};
                this._subscriberElements[index][key] = el
            }
            else {
                // this._needToInitElements = true;
                console.warn(`In ArrayObjState: Element ${sub} can't be found${this._needToInitElements || " (Mess with optimization)"}. Suggesion: Element is found using querySelector.`)
            }
        });
    }
    _getStateAsString(index, key) {
        // const index = sub.split('--')[1];
        // const key = sub.split('--')[2];
        return this._state[index][key];
    }
    _updateDOM() {
        if (this._needToInitElements) this._initElements();
        this._subscribers.forEach(sub => { 
            const index = sub.split('--')[1];
            const key = sub.split('--')[2]
            // document.querySelector(sub).textContent = this._getStateAsString(index, key)
            this._subscriberElements[index][key].textContent = this._getStateAsString(index, key)
        });
        this._runOnChangeEventHandlers()
    }
}

export function range(start, end) {
    return Array.from({length: end-start}, (_, i) => start+i);
}