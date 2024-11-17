var mode = 0;

let option1 = document.createElement('option');
option1.setAttribute("value", "userRating");
option1.innerHTML = "User Rating"
document.getElementById("orderBy").insertBefore(option1, document.getElementById("orderBy").children[1]);

let option2 = document.createElement('option');
option2.setAttribute("value", "dateOfRating");
option2.innerHTML = "User Rating Date"
document.getElementById("orderBy").insertBefore(option2, document.getElementById("orderBy").children[2]);


async function loadMoreContent() {

    const orderBy = document.getElementById("orderBy").value;
    const orderDir = document.getElementById("orderDir").value;

    if (mode == 0) {
        fetch("/api/loadUserAlbums?p=" + ratingsPage + "&userId=" + userId + "&orderBy=" + orderBy + "&orderDir=" + orderDir)
            .then(res => res.json())
            .then(function (json) {
                console.log(json);

                json.forEach(album => {
                    document.getElementById("album-ul").innerHTML += ejs.render(albumListItemTemplate, { album: album });

                })
            });
    }

    else if (mode == 1) {
        fetch("/api/loadUserRemembers?p=" + remembersPage + "&userId=" + userId + "&orderBy=" + orderBy + "&orderDir=" + orderDir)
            .then(res => res.json())
            .then(function (json) {
                console.log(json);

                json.forEach(album => {
                    document.getElementById("remember-ul").innerHTML += ejs.render(albumListItemTemplate, { album: album });
                })
            });
    }

    else {
        fetch("/api/loadUserRecommends?p=" + recommendsPage + "&userId=" + userId + "&orderBy=" + orderBy + "&orderDir=" + orderDir)
            .then(res => res.json())
            .then(function (json) {
                console.log(json);

                json.forEach(album => {
                    document.getElementById("recommend-ul").innerHTML += ejs.render(albumListItemTemplate, { album: album });
                })
            });
    }

}


let ratingsPage = 1;
let remembersPage = 1;
let recommendsPage = 1;

let isLoading = false;

window.onscroll = function () {
    scrollFunction();

    if ((window.innerHeight + window.scrollY) + 500 >= document.body.offsetHeight && !isLoading) {
        isLoading = true;

        console.log("You've reached the bottom of the page!");

        if (mode == 0) {
            ratingsPage++;
        } else if (mode == 1) {
            remembersPage++;
        } else {
            recommendsPage++;
        }

        loadMoreContent().then(() => {
            isLoading = false;
            assignColors();
        });

        // Simulate network delay
        return new Promise(resolve => setTimeout(resolve, 1000));
    }
};

displaymode(0);

function displaymode(newMode) {

    mode = newMode;

    if (newMode == 0) {
        document.getElementById("ratingsHead").style.color = "var(--font-color)";
        document.getElementById("remembersHead").style.color = "var(--detail-font-color)";
        document.getElementById("recommendationsHead").style.color = "var(--detail-font-color)";

        document.getElementById("album-ul").style.display = "block";
        document.getElementById("remember-ul").style.display = "none";
        document.getElementById("recommend-ul").style.display = "none";

        option1.style.display = "initial";
        option2.style.display = "initial";

    } else if (newMode == 1) {
        document.getElementById("ratingsHead").style.color = "var(--detail-font-color)";
        document.getElementById("remembersHead").style.color = "var(--font-color)";
        document.getElementById("recommendationsHead").style.color = "var(--detail-font-color)";

        document.getElementById("album-ul").style.display = "none";
        document.getElementById("remember-ul").style.display = "block";
        document.getElementById("recommend-ul").style.display = "none";

        option1.style.display = "none";
        option2.style.display = "none";

        if (document.getElementById("remember-ul").innerHTML == "") {
            loadMoreContent().then(() => {
                assignColors();
            });
        }
    } else {
        document.getElementById("ratingsHead").style.color = "var(--detail-font-color)";
        document.getElementById("remembersHead").style.color = "var(--detail-font-color)";
        document.getElementById("recommendationsHead").style.color = "var(--font-color)";

        document.getElementById("album-ul").style.display = "none";
        document.getElementById("remember-ul").style.display = "none";
        document.getElementById("recommend-ul").style.display = "block";

        option1.style.display = "none";
        option2.style.display = "none";

        if (document.getElementById("recommend-ul").innerHTML == "") {
            loadMoreContent().then(() => {
                assignColors();
            });
        }
    }

}


function applyFilter() {

    if (mode == 0) {
        ratingsPage = 1;
        var ul = document.getElementById('album-ul');
    } else if (mode == 1) {
        remembersPage = 1;
        var ul = document.getElementById('remember-ul');
    } else {
        recommendsPage = 1;
        var ul = document.getElementById('recommend-ul');
    }

    ul.innerHTML = "";

    loadMoreContent();
}