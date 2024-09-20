let option = document.createElement('option');
option.setAttribute("value", "userRating");
option.innerHTML = "User Rating"
document.getElementById("orderBy").insertBefore(option, document.getElementById("orderBy").children[1]);


async function loadMoreContent() {

    const orderBy = document.getElementById("orderBy").value;
    const orderDir = document.getElementById("orderDir").value;

    fetch("/api/loadUserAlbums?p=" + page + "&userId=" + userId + "&orderBy=" + orderBy + "&orderDir=" + orderDir)
        .then(res => res.json())
        .then(function (json) {
            console.log(json);

            json.forEach(album => {
                document.getElementById("album-ul").innerHTML += ejs.render(albumListItemTemplate, {album: album});
            })
        });


    // Simulate network delay
    return new Promise(resolve => setTimeout(resolve, 1000));
}