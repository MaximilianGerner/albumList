

async function loadMoreContent() {

    const orderBy = document.getElementById("orderBy").value;
    const orderDir = document.getElementById("orderDir").value;

    fetch("/api/loadAlbums?p=" + page + "&orderBy=" + orderBy + "&orderDir=" + orderDir)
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



let page = 1;

let isLoading = false;

window.onscroll = function () {
    if (isLoading) return;

    if ((window.innerHeight + window.scrollY) + 500 >= document.body.offsetHeight) {
        isLoading = true;

        console.log("You've reached the bottom of the page!");

        page++;

        loadMoreContent().then(() => {
            isLoading = false;
        });
    }
};