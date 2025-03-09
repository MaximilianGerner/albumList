//document.getElementById('loading').style.display = 'none';
//document.getElementById('content').style.display = 'block';




window.addEventListener('load', function () {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('content').style.display = 'block';
});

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

        <div id="searchbar">

<div id="search-form">
    <a href="/" id="home-button">
    <svg id="home-svg" viewBox="10 10 280 280" xmlns="http://www.w3.org/2000/svg" version="1.1">
<path d="M0 0 C17.8473427 -0.48306487 35.30960784 2.20629241 52.140625 8.15625 C52.8413916 8.40358887 53.5421582 8.65092773 54.26416016 8.90576172 C70.01174575 14.61358967 83.55582314 23.12004526 96.140625 34.15625 C96.96820313 34.85105469 97.79578125 35.54585937 98.6484375 36.26171875 C126.46023695 60.19381577 140.90862588 94.12467273 144.140625 130.15625 C146.53595659 163.4826025 136.08515098 198.11796468 115.140625 224.15625 C114.70105469 224.71248047 114.26148438 225.26871094 113.80859375 225.84179688 C90.37234816 255.32283779 57.96748028 272.0244894 21.05078125 277.625 C18.40597803 277.91135463 15.79955427 278.07023682 13.140625 278.15625 C11.94566406 278.19621094 10.75070313 278.23617188 9.51953125 278.27734375 C-25.64651095 279.04902605 -59.36764034 267.38809831 -85.859375 244.15625 C-86.68695313 243.46144531 -87.51453125 242.76664063 -88.3671875 242.05078125 C-116.17533849 218.12182374 -130.46775169 184.13606111 -133.859375 148.15625 C-135.16585745 130.3415868 -132.61217688 112.04082736 -126.859375 95.15625 C-126.51261719 94.11855469 -126.16585937 93.08085938 -125.80859375 92.01171875 C-120.91754664 78.38065617 -113.93813356 65.44290991 -104.859375 54.15625 C-104.44961426 53.6411084 -104.03985352 53.1259668 -103.61767578 52.59521484 C-79.85094324 22.88900224 -46.43566295 5.12726636 -8.796875 0.40625 C-5.86673677 0.2041715 -2.93492595 0.11882291 0 0 Z M65.140625 35.15625 C64.5532959 36.21815552 64.5532959 36.21815552 63.95410156 37.30151367 C62.1010924 40.6497487 60.24617235 43.99692128 58.390625 47.34375 C58.05481415 47.949841 57.7190033 48.55593201 57.37301636 49.1803894 C52.2244922 58.46854617 47.00466708 67.71162203 41.64746094 76.8815918 C40.94991699 78.08682495 40.94991699 78.08682495 40.23828125 79.31640625 C39.62738647 80.36260132 39.62738647 80.36260132 39.00415039 81.42993164 C37.99150321 83.13265936 37.99150321 83.13265936 38.140625 85.15625 C39.74819877 86.3551695 41.40423649 87.48930505 43.078125 88.59375 C49.54224551 93.15124764 55.55697867 98.98895733 59.140625 106.15625 C63.55234005 104.82581773 67.30578691 103.08564362 71.2890625 100.77734375 C71.85958344 100.44891983 72.43010437 100.12049591 73.01791382 99.78211975 C74.8533646 98.72422938 76.68445397 97.65902791 78.515625 96.59375 C79.77471621 95.86658305 81.0341578 95.14002247 82.29394531 94.4140625 C84.16820036 93.33387388 86.04222032 92.25330103 87.91503906 91.17062378 C92.88693737 88.29649567 97.88021136 85.4625776 102.890625 82.65625 C103.54466309 82.28943115 104.19870117 81.9226123 104.87255859 81.54467773 C106.29472687 80.74760571 107.71757373 79.9517445 109.140625 79.15625 C105.74820666 71.86802957 101.37747285 66.24987763 96.140625 60.15625 C95.52316406 59.39183594 94.90570313 58.62742187 94.26953125 57.83984375 C86.617296 48.64070503 76.51658311 41.05630461 66.140625 35.15625 C65.810625 35.15625 65.480625 35.15625 65.140625 35.15625 Z M-25.046875 104.58984375 C-35.45286836 114.08531269 -40.08132368 126.31914115 -40.859375 140.15625 C-40.53972621 152.1354689 -34.84355365 163.40646517 -26.859375 172.15625 C-16.24490615 181.04850371 -4.73694944 185.44650294 9.21484375 185.07421875 C20.72558643 183.6757173 32.62613307 177.73876606 40.1171875 168.796875 C47.91259979 157.49167993 52.41277277 146.22796626 50.703125 132.15625 C47.99531313 119.0391873 40.79929793 108.13291005 29.734375 100.76171875 C11.93953871 89.74714388 -8.74737594 91.53907699 -25.046875 104.58984375 Z M-56.22265625 175.015625 C-57.32826904 175.63171631 -58.43388184 176.24780762 -59.57299805 176.88256836 C-60.77271202 177.55697182 -61.97233585 178.23153565 -63.171875 178.90625 C-64.38893344 179.58692985 -65.60613824 180.26734808 -66.82348633 180.94750977 C-77.54290522 186.94522605 -88.21541013 193.02570062 -98.859375 199.15625 C-95.46151659 206.44437703 -91.110982 212.06916007 -85.859375 218.15625 C-85.1684375 218.99414062 -84.4775 219.83203125 -83.765625 220.6953125 C-76.19160183 229.59761585 -66.77527597 236.98571828 -56.859375 243.15625 C-56.199375 243.15625 -55.539375 243.15625 -54.859375 243.15625 C-54.46782227 242.44831299 -54.07626953 241.74037598 -53.67285156 241.01098633 C-51.8198424 237.6627513 -49.96492235 234.31557872 -48.109375 230.96875 C-47.77356415 230.362659 -47.4377533 229.75656799 -47.09176636 229.1321106 C-41.9432422 219.84395383 -36.72341708 210.60087797 -31.36621094 201.4309082 C-30.66866699 200.22567505 -30.66866699 200.22567505 -29.95703125 198.99609375 C-29.54976807 198.29863037 -29.14250488 197.60116699 -28.72290039 196.88256836 C-27.71025321 195.17984064 -27.71025321 195.17984064 -27.859375 193.15625 C-29.46694877 191.9573305 -31.12298649 190.82319495 -32.796875 189.71875 C-39.26099551 185.16125236 -45.27572867 179.32354267 -48.859375 172.15625 C-51.8228864 172.15625 -53.64391661 173.57333262 -56.22265625 175.015625 Z " transform="translate(144.859375,10.84375)"/>
<path d="M0 0 C3.20008327 2.46863567 4.88973538 3.79420614 6.1875 7.6875 C6.60517184 14.16141355 5.99519392 17.41185709 1.6875 22.4375 C-1.42594438 25.03203698 -4.90998256 24.9603305 -8.81640625 24.91015625 C-13.00614861 24.4428073 -16.17887386 21.84785137 -18.8125 18.6875 C-20.42636527 13.84590419 -20.64866487 9.47928187 -18.5 4.875 C-13.70468001 -1.34115554 -7.41639663 -3.46098509 0 0 Z " transform="translate(156.8125,138.3125)"/>
    </svg></a>

    <form id="search-combo" onsubmit="showSearchWindow()">
            <input type="text" id="search-input" placeholder="Search ..." autocomplete="off" aria-autocomplete="none" required>
            <button type="submit" id="search-button">
                <img src="/components/search-icon.png" height=25px width=25px id="search-icon">
            </button>
    </form>

    <button type="button" onclick="showMenu()" id="burger-menu">
        <img src="/components/burger-menu.png" height=30px width=30px id="burger-icon">
    </button>

</div>

    <div id="resultWindow"></div>

    <form id="editAlbum"></form>

    </div>

<div id="menu">
        <a class="menuItem" href="/user/` + getCookie('userId') + `">Me</a>
        <a class="menuItem" href="/artists">Artists</a>
        <a class="menuItem" href="/users">Users</a>
        <a class="menuItem" href="/logs">Logs</a>
        <a class="menuItem" href="/stats">Statistics</a>
        <a class="menuItem" href="/login" onclick="logout()">Logout</a>
</div>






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

    let numOfAlbums = Math.max(Math.round(document.getElementById("resultWindow").clientWidth / 350), 3);

    console.log(numOfAlbums);

    fetch("/api/searchAlbum?q=" + query + "&p=" + searchPage + "&n=" + numOfAlbums)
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
                image.setAttribute("class", "resultCover");
                image.setAttribute("width", "40%");

                a.appendChild(image);

                a.appendChild(albumTitle);
                a.appendChild(albumArtist);

                ul.appendChild(a);

            })

            let moreBut = document.getElementById("moreBut");
            moreBut.setAttribute("onclick", "appendMoreResults('" + query + "', " + (searchPage + 1) + ")");

        });

    let div = document.getElementById("resultWindow");
    div.scrollTop = div.scrollHeight + 100;

}


function showSearchWindow() {
    // Get the value of the input
    const query = encodeURI(document.getElementById("search-input").value);
    // Check if the input is not empty
    if (query) {

        document.getElementById("editAlbum").innerHTML = "";
        document.getElementById("editAlbum").setAttribute("style", "display: none;");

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


                form.setAttribute("style", "display: flex;");


                const editCover = document.createElement("div");
                editCover.setAttribute("id", "editCover");
                form.appendChild(editCover);


                const coverArt = document.createElement("img");
                coverArt.setAttribute("id", "coverArt");
                coverArt.setAttribute("src", json.images[1].url);
                coverArt.setAttribute("id", "coverArt");
                editCover.appendChild(coverArt);


                const coverArtInput = document.createElement("input");
                coverArtInput.setAttribute("autocomplete", "off");
                coverArtInput.setAttribute("name", "coverArtInput");
                coverArtInput.setAttribute("value", json.images[1].url);
                coverArtInput.setAttribute("id", "coverArtInput");
                coverArtInput.setAttribute("onchange", "document.getElementById('coverArt').setAttribute('src', this.value)");
                editCover.appendChild(coverArtInput);











                const editDetails = document.createElement("div");
                editDetails.setAttribute("id", "editDetails");
                form.appendChild(editDetails);


                const nameInput = document.createElement("input");
                nameInput.setAttribute("autocomplete", "off");
                nameInput.setAttribute("name", "nameInput");
                nameInput.setAttribute("type", "text");
                nameInput.setAttribute("value", json.name);
                nameInput.setAttribute("id", "nameInput");
                editDetails.appendChild(nameInput);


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
                editDetails.appendChild(artistsList);


                const releaseDateInput = document.createElement("input");
                releaseDateInput.setAttribute("autocomplete", "off");
                releaseDateInput.setAttribute("name", "releaseDateInput");
                releaseDateInput.setAttribute("type", "date");
                releaseDateInput.setAttribute("value", json["release_date"]);
                releaseDateInput.setAttribute("id", "releaseDateInput");
                editDetails.appendChild(releaseDateInput);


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
                                editDetails.appendChild(genresInput);

                            })
                    });

                const ratingInput = document.createElement("input");
                ratingInput.setAttribute("autocomplete", "off");
                ratingInput.setAttribute("name", "ratingInput");
                ratingInput.setAttribute("type", "number");
                ratingInput.setAttribute("step", "0.1");
                ratingInput.setAttribute("placeholder", "rating");
                ratingInput.setAttribute("max", "10");
                ratingInput.setAttribute("min", "0");
                ratingInput.autofocus = true;
                ratingInput.setAttribute("id", "ratingInput");
                editDetails.appendChild(ratingInput);


                const rememberCheck = document.createElement("input");
                rememberCheck.setAttribute("autocomplete", "off");
                rememberCheck.setAttribute("name", "rememberCheck");
                rememberCheck.setAttribute("id", "rememberCheck");
                rememberCheck.setAttribute("type", "checkbox");
                editDetails.appendChild(rememberCheck);

                const rememberLabel = document.createElement("label");
                rememberLabel.setAttribute("for", "rememberCheck");
                rememberLabel.innerHTML = "remember";
                rememberLabel.setAttribute("id", "rememberLabel");
                editDetails.appendChild(rememberLabel);


                const addButton = document.createElement("button");
                addButton.setAttribute("type", "submit");
                addButton.innerHTML = "Add";
                addButton.setAttribute("id", "addButton");
                editDetails.appendChild(addButton);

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
                document.getElementById("editAlbum").style.display = "none";
                document.getElementById("search-input").setAttribute("value", "");
            }).catch((err) => alert("Couldn't upload album! (" + err + ")"));

        document.getElementById("editAlbum").innerHTML = "";
        document.getElementById("search-input").setAttribute("value", "");

    });


}
/*
var menu_open = false;


function showMenu() {
    var x = document.getElementById("menu");
    if (menu_open) {
        x.style.display = "none";
        menu_open = false;

    } else {
        x.style.display = "flex";

        // Select the menu element
        const menu = document.querySelector('#menu');

        // Event listener to close the menu when clicking outside
        document.addEventListener('click', function (event) {
            console.log(event.target);
            if (menu_open && !menu.contains(event.target)) {
                document.getElementById("menu").style.display = "none";
            }
        });

        menu_open = true;

    }
}
*/




var menu_open = false;

// Function to show or hide the menu
function showMenu() {
    var x = document.getElementById("menu");
    if (menu_open) {
        x.style.display = "none";
        menu_open = false;
    } else {
        x.style.display = "flex";
        menu_open = true;
    }
}

// Event listener to handle clicks outside the menu
document.addEventListener('click', function (event) {
    const menu = document.querySelector('#menu');
    const button = document.querySelector('#burger-menu'); // Assuming your button has an id "menuButton"
    if (menu_open && !menu.contains(event.target) && !button.contains(event.target)) {
        menu.style.display = "none";
        menu_open = false;
    }
});