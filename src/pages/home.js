import { createApp } from "../app";
import { Component } from "../direct/component";
import { SimpleState } from "../direct/state";
import { getLocalStorage, setLocalStorage } from '../helper'


class HomePageComponent extends Component {
    constructor(containerElement, props) {
        super(containerElement, props)

        this.userName = new SimpleState(containerElement, localStorage.getItem("userName"), ['.home__span'])
        
        this.refresh()

        return this;
    }
    async refresh() {
        console.log('refreshing...')
        const res = await fetch('http://localhost:8080/refresh', {
            method: "POST",
            // headers: { "COntent-Type": "application/json"},
            // body: JSON.stringify()
            credentials: 'include',
        })        
        const resData = await res.json()
        if (!res.ok) {
            console.error(`${res.status} ${res.statusText}: ${resData.error}`)
            return;
        }

        console.log(`${res.status} ${res.statusText}: ${resData}`)
        // console.log(resData)
    }
    localStorageChangeHandler() {
        console.log('storage change')
        const userName = getLocalStorage('userName')
        if (this.userName.get() !== userName)
        this.userName.set(userName);
    }
    bindEvents() {
        setInterval(this.refresh, 4 * 60 * 1000)

        window.addEventListener('storage', this.localStorageChangeHandler)
        window.addEventListener('localStorageChange', this.localStorageChangeHandler)
    }
    template() {
        return `<div>
            Hello <span class="home__span"></span>
        </div>`
    }
}

createApp((parentElement) => new HomePageComponent(parentElement, {}));