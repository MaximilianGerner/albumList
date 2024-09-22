var userId = getCookie("userId");


document.getElementById("editForm")?.addEventListener("submit", function (event) {
    event.preventDefault();

    let artists = [];

    for (let i = 0; i < document.getElementsByClassName("artistInput").length; i++) {
        let element = document.getElementsByClassName("artistInput")[i];
        artists.push(element.value);
    }

    let albumName = document.getElementById("albumName").value;

    let releaseDate = document.getElementById("releaseDate").value;

    let coverLink = document.getElementById("coverLink").value;

    let genres = document.getElementById("genres").value;

    let data = {albumId, albumName, artists, releaseDate, coverLink, genres, userId};

    console.log(data);


    fetch("/api/updateAlbum", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(function (res) {
            console.log(res);
            window.location.replace("/album/" + albumId);
        }).catch((err) => alert("Couldn't upload changes! (" + err + ")"));

})


function addArtistInput() {

    let li = document.createElement("li");

    let input = document.createElement("input");
    input.setAttribute("type", "text");
    input.setAttribute("class", "artistInput");
    input.setAttribute("type", "text");
    input.setAttribute("required", "true");
    li.appendChild(input);

    let button = document.createElement("button");
    button.setAttribute("type", "button");
    button.setAttribute("onclick", "removeArtist(this)");
    button.innerHTML = "-";
    li.appendChild(button);

    document.getElementById("artistInputList").appendChild(li);

}


function removeArtist(button) {
    button.previousElementSibling.remove();
    button.remove();
}