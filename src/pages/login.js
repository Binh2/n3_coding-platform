import { Component } from '../direct/component.js';
import { createApp } from '../app.js';
import { setLocalStorage } from '../helper.js';

class LoginPageComponent extends Component {
    constructor(containerElement, props) {
        super(containerElement, props)
        
        return this;
    }
    bindEvents() {
        document.querySelector('.js-form--submit').addEventListener('submit', async function(evt) {
            evt.preventDefault();

            const data = new FormData(evt.target)
            const formObject = Object.fromEntries(data.entries());

            const res = await fetch('http://localhost:8080/login', {
                method: "POSt",
                headers: { "Content-Type": "application/json"},
                body: JSON.stringify({
                    username: formObject.username,
                    password: formObject.password,
                }),
                credentials: 'include'
            })
            const resData = await res.json();
            console.log('res.ok', res.ok, !res.ok)
            if (!res.ok) {
                console.error(`${res.status} ${res.statusText}: ${resData.error}`)
                return;
            }

            // window.res = res;
            // console.log('cookies:', res.headers.getSetCookie())
            console.log('user: ', resData)
            setLocalStorage("userName", resData.userName)

            // console.log(data, formObject)
        }.bind(this))
    }
    template() {
        return `
        <form class="js-form--submit">
            <label>Username: 
                <input name="username" />
            </label>
            <br>
            <label>Password: 
                <input name="password" type="password" />
            </label>
            <br>
            <button type="submit">Submit</button>
        </form>
        `
    }
}

createApp((parentElement) => new LoginPageComponent(parentElement, {}))