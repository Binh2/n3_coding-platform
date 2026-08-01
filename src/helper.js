// @ts-check

/**
 * @param {string} name
 * @param {string} value
 * @param {number} maxAge duration in seconds
 * @param {string} path to check if requested URL matches with path/*
 * @param {string} domain
 * @param {boolean} secure
 * @param {boolean} httpOnly
 */
function setCookie(name, value, maxAge, path, domain, secure=true, httpOnly=true) {
    let cookieText = `${name}=${value || ""}`
    let maxAgeText = `; Max-Age=${maxAge}`;
    let pathText = `; Path=${path}`;
    let domainText = `; Domain=${domain}`;
    let secureText = secure ? `; Secure` : '';
    let httpOnlyText = httpOnly ? `; HttpOnly` : '';
    let result = `${cookieText}${maxAgeText}${pathText}${domainText}${secureText}${httpOnlyText}`;
    document.cookie = result
}
function getCookieFromRes() {

}

/**
 * 
 * @param {string} key 
 * @param {string} value 
 */
export function setLocalStorage(key, value) {
    localStorage.setItem(key, value)

    const event = new CustomEvent('localStorageChange', {
        // key, value
        detail: {
            key, 
            value,
        }
    })
    window.dispatchEvent(event)
}

/**
 * 
 * @param {string} key 
 * @returns {string | null}
 */
export function getLocalStorage(key) {
    return localStorage.getItem(key);
}