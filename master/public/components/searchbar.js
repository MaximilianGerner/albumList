var link = document.createElement('link');
link.rel = 'stylesheet';
link.type = 'text/css';
link.href = '/components/barstyle.css';

document.getElementsByTagName('head')[0].appendChild(link);


assignColors();

function assignColors() {
    Array.from(document.getElementsByClassName("score")).forEach(element => {
        const value = parseFloat(element.innerHTML.replace(/[()]/g, ''));
        const red = Math.max(0, 255 - (value * 25.5));
        const green = Math.min(255, value * 18);
        element.style.backgroundColor = `rgb(${red}, ${green}, 0)`;
    });
}



function logout() {
    document.cookie = "userId=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";
    document.cookie = "userName=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";
}





class Searchbar extends HTMLElement {
    constructor() {
        super();
    }


    connectedCallback() {
        this.innerHTML = `

<div id="search-form">
    <a href="/" id="home-button"><img src="/components/logo.png" height=100% width=100%></a>

    <form id="search-combo" onsubmit="showSearchWindow()">
            <input type="text" id="search-input" placeholder="Search ..." autocomplete="off" aria-autocomplete="none">
            <button type="submit" id="search-button">
                <img src="/components/search-icon.png" height=25px width=25px id="search-icon">
            </button>
    </form>

    <button type="button" onclick="showMenu(); return false;" id="burger-menu">
        <img src="/components/burger-menu.png" height=30px width=30px id="burger-icon">
    </button>

</div>

<div id="menu">
    <ul>
        <li><a href="/user/` + getCookie('userId') + `">Me</a></li>
        <li><a href="/artists">Artists</a></li>
        <li><a href="/users">Users</a></li>
        <li><a href="/logs">Logs</a></li>
        <li><a href="/stats">Statistics</a></li>
        <li><a href="/login" onclick="logout()">Logout</a></li>
    </ul>
</div>


<div id="resultWindow"></div>

<form id="editAlbum"></form>

<!-- <script src="/components/search.js"></script> -->
    `
    }
}


customElements.define('searchbar-component', Searchbar);


// Get the elements from the document
var searchInput = document.getElementById("search-input");

window.onload = function () {
    document.getElementById("search-combo").addEventListener('submit', function (event) {
        event.preventDefault();
    });
};
// Add an event listener to the form submission


function appendMoreResults(query, searchPage) {

    fetch("/api/searchAlbum?q=" + query + "&p=" + searchPage)
        .then(res => res.json())
        .then(function (json) {
            // console.log(json);

            const ul = document.getElementById('searchResults');


            json.forEach(album => {

                let a = document.createElement('a');
                a.setAttribute("class", "searchResult");

                if (album.internal_src) {
                    a.setAttribute("href", "/album/" + album.albumId);
                } else if (userId != 0) {
                    a.setAttribute("onclick", "editAlbum('" + album.albumId + "')");
                }


                const albumTitle = document.createElement("div");
                albumTitle.innerHTML = album.albumName;
                albumTitle.setAttribute("class", "searchAlbumTitle");

                a.appendChild(albumTitle);

                const albumArtist = document.createElement("div");
                albumArtist.innerHTML = album.artists[0];
                albumArtist.setAttribute("class", "searchAlbumArtist");

                a.appendChild(albumArtist);

                const image = document.createElement("img");

                image.setAttribute("onerror", "this.src='/components/loading.gif';");
                image.setAttribute("src", album.coverLink);
                image.setAttribute("width", "40%");

                a.appendChild(image);

                a.appendChild(albumTitle);
                a.appendChild(albumArtist);

                ul.appendChild(a);

            })


            let moreBut = document.getElementById("moreBut");
            moreBut.setAttribute("onclick", "appendMoreResults('" + query + "', " + (searchPage + 1) + ")");
        });

}


function showSearchWindow() {
    // Get the value of the input
    const query = encodeURI(document.getElementById("search-input").value);
    // Check if the input is not empty
    if (query) {

        document.getElementById("editAlbum").innerHTML = "";

        const div = document.getElementById("resultWindow");
        div.innerHTML = "";

        const ul = document.createElement('ul');

        ul.setAttribute("id", "searchResults");

        appendMoreResults(query, 0);

        div.appendChild(ul);


        const moreBut = document.createElement("p");
        moreBut.setAttribute("onclick", "appendMoreResults('" + query + "', 1)");
        moreBut.setAttribute("id", "moreBut");
        moreBut.innerHTML = "+";
        div.appendChild(moreBut);

    } else {
        // Display a message if the input is empty
        alert("Please enter a query");
    }
}


function editAlbum(id) {
    document.getElementById("resultWindow").innerHTML = "";

    const form = document.getElementById("editAlbum");

    fetch("/api/getAccessToken").then(response => response.text()).then(function (token) {
        fetch("https://api.spotify.com/v1/albums/" + id,
            {
                method: 'GET', headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                }
            }).then(response => response.json()).then(async function (json) {


                const coverArtInput = document.createElement("input");
                coverArtInput.setAttribute("name", "coverArtInput");
                coverArtInput.setAttribute("value", json.images[1].url);
                coverArtInput.setAttribute("onchange",
                    "document.getElementById('coverArt').setAttribute('src', this.value)");
                form.appendChild(coverArtInput);

                const coverArt = document.createElement("img");
                coverArt.setAttribute("id", "coverArt");
                coverArt.setAttribute("src", json.images[1].url);
                form.appendChild(coverArt);


                const nameInput = document.createElement("input");
                nameInput.setAttribute("name", "nameInput");
                nameInput.setAttribute("type", "text");
                nameInput.setAttribute("value", json.name);
                form.appendChild(nameInput);


                const artistsList = document.createElement("ul");
                artistsList.setAttribute("name", "artistsList");
                artistsList.setAttribute("id", "artistsList")
                for (let i = 0; i < json.artists.length; i++) {
                    let artistInput = document.createElement("input");
                    artistInput.setAttribute("name", "artistInput" + i);
                    artistInput.setAttribute("type", "text");
                    artistInput.setAttribute("value", json.artists[i].name);
                    artistsList.appendChild(artistInput);
                }
                form.appendChild(artistsList);


                const releaseDateInput = document.createElement("input");
                releaseDateInput.setAttribute("name", "releaseDateInput");
                releaseDateInput.setAttribute("type", "date");
                releaseDateInput.setAttribute("value", json["release_date"]);
                form.appendChild(releaseDateInput);


                await fetch("/api/getAccessToken")
                    .then(response => response.text())
                    .then(async function (token) {
                        await fetch("https://api.spotify.com/v1/artists/" + json.artists[0].id,
                            {
                                method: 'GET', headers: {
                                    "Content-Type": "application/json",
                                    "Authorization": "Bearer " + token
                                }
                            })
                            .then(response => response.json())
                            .then(function (json) {

                                let genres = "";
                                if (json.genres.length > 0) {
                                    genres = json.genres[0];

                                    for (let i = 1; i < json.genres.length; i++) {
                                        genres += ", " + json.genres[i];
                                    }
                                }

                                const genresInput = document.createElement("input");
                                genresInput.setAttribute("name", "genresInput");
                                genresInput.setAttribute("type", "text");
                                genresInput.setAttribute("placeholder", "genres");
                                genresInput.setAttribute("value", genres);
                                form.appendChild(genresInput);

                            })
                    });

                const ratingInput = document.createElement("input");
                ratingInput.setAttribute("name", "ratingInput");
                ratingInput.setAttribute("type", "number");
                ratingInput.setAttribute("step", "0.1");
                ratingInput.setAttribute("placeholder", "rating");
                ratingInput.setAttribute("max", "10");
                ratingInput.setAttribute("min", "0");
                ratingInput.autofocus = true;
                form.appendChild(ratingInput);


                const rememberCheck = document.createElement("input");
                rememberCheck.setAttribute("name", "rememberCheck");
                rememberCheck.setAttribute("id", "rememberCheck");
                rememberCheck.setAttribute("type", "checkbox");
                form.appendChild(rememberCheck);

                const rememberLabel = document.createElement("label");
                rememberLabel.setAttribute("for", "rememberCheck");
                rememberLabel.innerHTML = "remember";
                form.appendChild(rememberLabel);


                const addButton = document.createElement("button");
                addButton.setAttribute("type", "submit");
                addButton.innerHTML = "Add";
                form.appendChild(addButton);

                const hr = document.createElement("hr");
                form.appendChild(hr);

            })
    });


    document.getElementById("editAlbum").addEventListener("submit", function (event) {

        event.preventDefault();

        let artistsLi = document.getElementById("artistsList").getElementsByTagName("input");

        let artists = {};

        console.log(artistsLi[0]);

        for (let i = 0; i < artistsLi.length; i++) {
            artists[i] = artistsLi[i].value;
            console.log(artistsLi[i].value);
        }

        let rating = event.target.elements.ratingInput.value;

        if (rating < 0 || rating > 10 || (rating * 10) % 1 != 0) {
            alert("Invalid rating!");
            return;
        }

        let data = {
            albumName: event.target.elements.nameInput.value,
            releaseDate: event.target.elements.releaseDateInput.value,
            genres: event.target.elements.genresInput.value,
            coverLink: event.target.elements.coverArtInput.value,
            userId: userId,
            rating: rating,
            artists: artists,
            remember: event.target.elements.rememberCheck.checked,
            sessionToken: getCookie("sessionToken")
        };

        // console.log(JSON.stringify(data));

        fetch("/api/insertAlbum", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
            .then((response) => response.json())
            .then(function (json) {
                console.log(json);
                document.getElementById("editAlbum").innerHTML = "";
                document.getElementById("search-input").setAttribute("value", "");
            }).catch((err) => alert("Couldn't upload album! (" + err + ")"));

        document.getElementById("editAlbum").innerHTML = "";
        document.getElementById("search-input").setAttribute("value", "");

    });


}


function showMenu() {
    var x = document.getElementById("menu");
    if (x.style.display === "block") {
        x.style.display = "none";
    } else {
        x.style.display = "block";
    }
}
