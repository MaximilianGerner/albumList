function rate() {
    let rating = document.getElementById("rating").value;

    if (rating == "") {
        alert("Select a rating");
    } else {
        fetch("http://localhost:8000/api/rateAlbum", {
            method: "POST",
            body: JSON.stringify({
                albumId: albumid,
                userId: getCookie("userid"),
                rating: rating
            }),
            headers: {
                "Content-type": "application/json"
            }
        })
            //.then((response) => response.json())
            .then(function (json) {
                console.log(json);
                document.getElementById("rating").setAttribute("value", "");
            }).catch((err) => alert("Couldn't upload rating! (" + err + ")"));
    }
}