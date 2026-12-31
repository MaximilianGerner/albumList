var albumListItemTemplate =
    `
                <li>
            <div onclick="window.location.href='/album/<%= album.albumId %>';" class="listItemAlbum">

                <div class="albumCover">
                    <div class="loader"></div>
                    <img class="albumCover" src=<%= album.coverLink %>>
                </div>

                <ul class="albumData">
                    <div class="albumName">
                        <%= album.albumName %>
                    </div>

                    <div class="albumArtist">
                        <% for (var i = 0; i < album.artists.length; i++) { %>
                            <a href="/artist/<%= album.artistIds[i] %>"><%= album.artists[i] %></a><!--
                    --><% if (i < album.artists.length - 1) { %>, <% } %>
                        <% } %>
                    </div>

                    <div class="ratings">

                            <div class="ratedBy">
                                <%= album.userName %>
                            </div>
                            <div class="userRating <%= album.score != null ? 'score' : 'comment' %>">
                            <% if (album.score != null) { %>
                                <%= album.score.toFixed(1) %>
                                <% } else { %>
                                <%= album.text %>
                                <% } %>
                            </div>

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
                document.getElementById("album-ul").innerHTML += ejs.render(albumListItemTemplate, { album: album });
            })

            assignColors();
        });


    // Simulate network delay
    return new Promise(resolve => setTimeout(resolve, 1000));
}


albums.forEach((album) => {
    document.getElementById("album-ul").innerHTML += ejs.render(albumListItemTemplate, { album: album });
});



