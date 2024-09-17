document.body.innerHTML += `

<div class="filters">
    <select id="orderBy">
        <option value="averageRating">Average Rating</option>
        <option value="fairAverageRating">Fair Average Rating</option>
        <option value="releaseDate">Release Date</option>
        <option value="albumName">Album Name</option>
        <option value="artists">Artist Name</option>
        <option value="controversy">Controversy</option>
        <option value="addedDate">Added Date</option>
        <option value="dateOfRating">Latest Rating</option>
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

    loadMoreContent();
}
//<img src="www.gogole.comasdf" onload="imageLoaded(this)" width=100px height=100px>

var albumListItemTemplate =
    `

<li>
    <div onclick="window.location.href='/album/<%= album.albumId %>';" class="listItemAlbum">

        <div class="albumCover">
            <div class="loader"></div>
            <img src=<%= album.coverLink %> onload="imageLoaded(this)" width=100px height=100px>
            
        </div>

        <ul class="albumData">
            <div class="albumName">
                <%= album.albumName %>
            </div>

            <div class="albumArtist">
                <% for (var i = 0; i < album.artists.length; i++) { %>
                    <a href="/artist/<%= album.artistIds[i] %>"><%= album.artists[i] %></a>

                    <% if (i < album.artists.length - 1) { %>,
                    <% } %>
                <% } %>
            </div>

            <div class="ratings">

                <div class="albumRating">
                    <% if (album.averageRating) { %>
                        <%= album.averageRating.toFixed(2) %>
                    <% } else { %>
                        NA
                    <% } %>
                </div>

                <div class="albumFairRating">
                    <% if (album.fairAverageRating) { %>
                        <%= album.fairAverageRating.toFixed(2) %>
                    <% } else { %>
                        NA
                    <% } %>
                </div>
                
                
                <% if (album.score) { %>
                    <div class="userRating">
                        <%= album.score.toFixed(1) %>
                    </div>
                <% } %>

            </div>

            <div class="albumDate">
                <%= (new Date(album.releaseDate)).toLocaleDateString("de-DE") %>
            </div>

            <div class="albumGenre">
                <%= album.genres %>
            </div>
        </ul>
    </div>
</li>
        
        `;


function imageLoaded(img) {
    img.classList.add('loaded');
    img.previousElementSibling.style.display = 'none';
}


albums.forEach((album) => {
    document.getElementById("album-ul").innerHTML += ejs.render(albumListItemTemplate, {album: album});
});


let page = 1;

let isLoading = false;

window.onscroll = function () {
    if (isLoading) return;

    if ((window.innerHeight + window.scrollY) + 400 >= document.body.offsetHeight) {
        isLoading = true;

        console.log("You've reached the bottom of the page!");

        page++;

        loadMoreContent().then(() => {
            isLoading = false;
        });
    }
};