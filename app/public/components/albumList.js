document.addEventListener('DOMContentLoaded', function () {
    document.body.innerHTML += '<button id="topBtn" onclick="topFunction()"><i class="fas fa-arrow-up"></i></button>';
    document.head.innerHTML += '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">';
});


function scrollFunction() {

    const topButton = document.getElementById("topBtn");

    if (document.documentElement.scrollTop > 1000) {
        topButton.style.display = "block";
    } else {
        topButton.style.display = "none";
    }

}

// When the user clicks on the button, scroll to the top of the document
function topFunction() {
    document.getElementById("topBtn").style.display = "none";

    window.scrollTo({ top: 0, behavior: 'smooth' });
}


document.getElementById("content").innerHTML += `

<div class="filters">
    <select id="orderBy">
            <option value="RAND(` + seed + `)">Random</option>
        <option value="averageRating">Average Rating</option>
        <option value="fairAverageRating">Fair Average Rating</option>
        <option value="releaseDate">Release Date</option>
        <option value="albumName">Album Name</option>
        <option value="artists">Artist Name</option>
        <option value="controversy">Controversy</option>
        <option value="addedDate">Added Date</option>
    </select>

    <select id="orderDir">
        <option value="DESC">Descending</option>
        <option value="ASC">Ascending</option>
    </select>

    <button onclick="applyFilter()" id="apply">Apply</button>
</div>

<ul id="album-ul"></ul>
`


function applyFilter() {

    page = 1;

    const ul = document.getElementById('album-ul');

    ul.innerHTML = "";

    loadMoreContent().then(() => {
        assignColors();
    });

}
//<img src="www.gogole.comasdf" onload="imageLoaded(this)" width=100px height=100px>

function escapeHtml(value) {
    return String(value == null ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function renderAlbumItem(album) {
    const artists = Array.isArray(album.artists) ? album.artists : [];
    const artistIds = Array.isArray(album.artistIds) ? album.artistIds : [];

    let artistLinks = "";
    artists.forEach(function (artist, i) {
        artistLinks += '<a href="/artist/' + escapeHtml(artistIds[i]) + '">' + escapeHtml(artist) + '</a>';
        if (i < artists.length - 1) artistLinks += ", ";
    });

    let rating = "NA";
    if (album.fairAverageRating) {
        rating = '<div class="albumFairRating score">' + album.fairAverageRating.toFixed(2) + '</div>';
    } else if (album.averageRating) {
        rating = '<div class="albumRating score">' + album.averageRating.toFixed(2) + '</div>';
    } else {
        rating = '<div class="albumRating score">NA</div>';
    }

    let userRating = "";
    if (album.userRating) {
        userRating = '<div class="userRating score">' + album.userRating.toFixed(1) + '</div>';
    }

    return `
<li>
    <div onclick="window.location.href='/album/${escapeHtml(album.albumId)}';" class="listItemAlbum">

        <div class="albumCover">
            <div class="loader"></div>
            <img class="albumCover" src="${escapeHtml(album.coverLink)}" onload="imageLoaded(this)">
        </div>

        <ul class="albumData">
            <div class="albumName serif">
                ${escapeHtml(album.albumName)}
            </div>

            <div class="albumArtist serif">
                ${artistLinks}
            </div>

            <div class="ratings">
                ${rating}
                ${userRating}
            </div>

            <div class="albumDate serif">
                ${new Date(album.releaseDate).toLocaleDateString("de-DE")}
            </div>

            <div class="albumGenre serif">
                ${escapeHtml(album.genres)}
            </div>
        </ul>
    </div>
</li>
`;
}


function imageLoaded(img) {
    img.classList.add('loaded');
    img.previousElementSibling.style.display = 'none';
}


albums.forEach((album) => {
    document.getElementById("album-ul").innerHTML += renderAlbumItem(album);
});


window.onscroll = function () {

    if (isLoading) return;

    scrollFunction();

    if ((window.innerHeight + window.scrollY) + 1500 >= document.body.offsetHeight) {


        isLoading = true;

        console.log("You've reached the bottom of the page!");

        page++;

        loadMoreContent().then(() => {
            isLoading = false;
            assignColors();
        });

        // Simulate network delay
        return new Promise(resolve => setTimeout(resolve, 1000));

    }
};
