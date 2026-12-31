function escapeHtml(value) {
    return String(value == null ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function renderLogAlbumItem(album) {
    const artists = Array.isArray(album.artists) ? album.artists : [];
    const artistIds = Array.isArray(album.artistIds) ? album.artistIds : [];

    let artistLinks = "";
    artists.forEach(function (artist, i) {
        artistLinks += '<a href="/artist/' + escapeHtml(artistIds[i]) + '">' + escapeHtml(artist) + '</a>';
        if (i < artists.length - 1) artistLinks += ", ";
    });

    const ratingClass = album.score != null ? "score" : "comment";
    const ratingText = album.score != null ? album.score.toFixed(1) : escapeHtml(album.text);

    return `
<li>
    <div onclick="window.location.href='/album/${escapeHtml(album.albumId)}';" class="listItemAlbum">

        <div class="albumCover">
            <div class="loader"></div>
            <img class="albumCover" src="${escapeHtml(album.coverLink)}">
        </div>

        <ul class="albumData">
            <div class="albumName">
                ${escapeHtml(album.albumName)}
            </div>

            <div class="albumArtist">
                ${artistLinks}
            </div>

            <div class="ratings">
                <div class="ratedBy">
                    ${escapeHtml(album.userName)}
                </div>
                <div class="userRating ${ratingClass}">
                    ${ratingText}
                </div>
            </div>

            <div class="albumDate">
                ${new Date(album.releaseDate).toLocaleDateString("de-DE")}
            </div>

            <div class="albumGenre">
                ${escapeHtml(album.genres)}
            </div>
        </ul>
    </div>
</li>
`;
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

async function loadMoreContent() {

    fetch("/api/loadLogAlbums?p=" + page)
        .then(res => res.json())
        .then(function (json) {
            console.log(json);

            json.forEach(album => {
                document.getElementById("album-ul").innerHTML += renderLogAlbumItem(album);
            })

            assignColors();
        });


    // Simulate network delay
    return new Promise(resolve => setTimeout(resolve, 1000));
}


albums.forEach((album) => {
    document.getElementById("album-ul").innerHTML += renderLogAlbumItem(album);
});



