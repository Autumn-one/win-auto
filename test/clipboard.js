const {clipboard} = require("..")

const ret = clipboard.getText()
console.log("ret:")
console.log(ret)

setTimeout(() => 123,1000)