async function main(){
    const response = await fetch("http://localhost:3000/partidas/1/adivinar", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            numero: 5
        })
    })
    const data = await response.json();
    console.log(data);
}

main();
