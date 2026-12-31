document.body.innerHTML += `

<div class="filters">
    <select id="orderBy">
        <option value="RAND(` + seed + `)">Random</option>
        <option value="averageRating">Average Rating</option>
        <option value="calcScore">Calculated Score</option>
        <option value="artistName">Artist Name</option>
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


function escapeHtml(value) {
    return String(value == null ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function renderArtistItem(artist) {
    const rating = artist.averageRating ? artist.averageRating.toFixed(2) : "NA";

    return `
<li>
    <div onclick="window.location.href='/artist/${escapeHtml(artist.artistId)}';" class="listItemAlbum">

        <div class="albumCover">
            <div class="loader albumCover"></div>
            <img class="albumCover" src="${escapeHtml(artist.coverLink)}" onload="imageLoaded(this)" width="100" height="100">
        </div>

        <ul class="albumData">
            <div class="albumArtist">
                ${escapeHtml(artist.artistName)}
            </div>

            <div class="ratings">
                <div class="albumFairRating score">
                    ${rating}
                </div>
            </div>

            <div class="albumGenre">
                ${escapeHtml(artist.genres)}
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


artists.forEach((artist) => {
    document.getElementById("album-ul").innerHTML += renderArtistItem(artist);
});


let page = 1;

let isLoading = false;



window.onscroll = function () {

    if (isLoading) return;

    scrollFunction();

    if ((window.innerHeight + window.scrollY) + 500 >= document.body.offsetHeight) {

        isLoading = true;

        console.log("You've reached the bottom of the page!");

        page++;
        topBtn.style.display = "block";

        loadMoreContent().then(() => {
            isLoading = false;
            assignColors();
        });
    }
};




async function loadMoreContent() {

    const orderBy = document.getElementById("orderBy").value;
    const orderDir = document.getElementById("orderDir").value;

    fetch("/api/loadArtists?p=" + page + "&orderBy=" + orderBy + "&orderDir=" + orderDir + "&seed=" + seed)
        .then(res => res.json())
        .then(function (json) {
            console.log(json);

            json.forEach(artist => {

                document.getElementById("album-ul").innerHTML += renderArtistItem(artist);

            })
        });


    // Simulate network delay
    return new Promise(resolve => setTimeout(resolve, 1000));
}


function scrollFunction() {

    const topButton = document.getElementById("topBtn");

    if (document.documentElement.scrollTop > 1000) {
        topButton.style.display = "block";
    } else {
        topButton.style.display = "none";
    }

}


document.addEventListener('DOMContentLoaded', function () {
    document.body.innerHTML += '<button id="topBtn" onclick="topFunction()"><i class="fas fa-arrow-up"></i></button>';
    document.head.innerHTML += '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">';
});


// When the user clicks on the button, scroll to the top of the document
function topFunction() {
    document.getElementById("topBtn").style.display = "none";

    window.scrollTo({ top: 0, behavior: 'smooth' });
}
