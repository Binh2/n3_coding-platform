import { Component } from '../direct/component.js';
import { createApp } from '../app.js';
class RegisterPageComponent extends Component {
    constructor(containerElement, props) {
        super(containerElement, props)

        return this;
    }
    bindEvents() {
        document.querySelector('.js-form--submit').addEventListener('submit', async function(evt) {
            evt.preventDefault();

            const data = new FormData(evt.target)
            const formData = Object.fromEntries(data.entries());
            const reqPayload = {
                name: formData.name,
                username: formData.username,
                password: formData.password,
            };

            const res = await fetch('http://localhost:8080/register', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(reqPayload)
            })

            const resData = await res.json();
            if (!res.ok) {
                console.error("Can't create user", resData.error)
            }
            console.log(resData)
        }.bind(this))
    }
    template() {
        return `
        <form class="js-form--submit">
            <label>Name:
                <input name="name" />
            </label>
            <br>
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

createApp((parentElement) => new RegisterPageComponent(parentElement, {}))