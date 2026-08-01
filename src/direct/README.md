# Introduction

This is a tool I developed in Vanilla JS to manage states for less boilerplate code. It only provide boilerplate code for states, components and nothing else. It is called Direct, because it is based on ReactJS but directly access document instead of having virtual nodes like React

It in its early stages right now, but it can do:
- Manage states for simple types (number, string, boolean), object type, and array of objects. You can change anything on DOM based on the state effectively. Limitation: can't manage object of object. 
- Component are not completely isolate from one another, but as long as you use unique query selector or class name for your HTML template; it should be good. Limitation: None. Annoyance: 
