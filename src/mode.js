// The online edition uses the same ordinary browser save as the offline edition.
const playerStore={
 getItem(k){return localStorage.getItem(k)},
 setItem(k,v){localStorage.setItem(k,v)},
 removeItem(k){localStorage.removeItem(k)}
}
