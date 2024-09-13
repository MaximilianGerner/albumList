function rate() {
    let rating = document.getElementById("rating").value;

    let data = {
        albumId: albumId,
        userId: getCookie("userid"),
        rating: rating
    };

    console.log(JSON.stringify(data));

    if (rating == "") {
        alert("Select a rating");
    } else {
        fetch("http://localhost:8000/api/rateAlbum", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
            .then(response => response.json())
            .then(function (json) {
                console.log(json);
                document.getElementById("rating").setAttribute("value", "");
            }).catch((err) => alert("Couldn't upload rating! (" + err + ")"));
    }
}


function remember() {

    let data = {
        userId: userId,
        albumId: albumId,
    };

    console.log(JSON.stringify(data));


    fetch("http://localhost:8000/api/rememberAlbum", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(response => response.json())
        .then(function (json) {
            console.log(json);
        }).catch((err) => alert("Couldn't upload remember! (" + err + ")"));

}