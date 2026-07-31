// Import the express module
const express = require('express');

// Import the https module
const https = require('https');

// Import the fs module
const fs = require('fs');


const path = __dirname;


const dotenv = require('dotenv')
dotenv.config({ path: path + "/../.env" });

// sql

console.log("================================================")
console.log({
    host: "db",
    user: "root",
    password: process.env.MYSQL_ROOT_PASSWORD,
    connectionLimit: 5,
    database: process.env.MYSQL_DATABASE
})

const mariadb = require('mariadb');
const pool = mariadb.createPool({
    host: "db",
    user: "root",
    password: process.env.MYSQL_ROOT_PASSWORD,
    connectionLimit: 5,
    database: process.env.MYSQL_DATABASE
});

const conn = pool.getConnection();


// Create an express app
const app = express();

// Set the port number
const port = 8000;


const options = {
    key: fs.readFileSync(path + '/.ssl/myserver.key'), // Change this to your key file if separate
    cert: fs.readFileSync(path + '/.ssl/ssl.pem') // Your certificate file
}

app.use(express.static(path + "/public"));

app.use(express.json());

// ejs
app.set('view engine', 'ejs');
app.set('views', path + '/public');


app.get("", (req, res) => {

    let seed = getRandomSeed() * randomizer;

    let page = 1;

    if (req.query.page) {
        page = req.query.page;
    }

    const items = getQuery(page, 40, "RAND(" + seed + ")", "ASC");

    items.then(function (items) {
        //console.log(items);
        res.render("index", { page, items, seed });
    });
});


// Listen on the port
https.createServer(options, app).listen(port, () => {
    console.log('HTTPS server running on port ' + port);
});




app.get("/album/:albumId", (req, res) => {

    try {

        const users = getAllUsers();

        users.then(function (users) {

            const albumData = getAlbumData(req.params.albumId);

            albumData.then(function (albumData) {

                const albumRatingData = getAlbumRatingData(req.params.albumId);

                albumRatingData.then(function (albumRatingData) {

                    const newRatings = getNewestAlbumRatings(req.params.albumId);

                    newRatings.then(function (newRatings) {

                        const oldRatings = getAllAlbumRatings(req.params.albumId);

                        oldRatings.then(function (oldRatings) {

                            const remembereds = getAlbumRemembereds(req.params.albumId);

                            remembereds.then(function (remembereds) {

                                const recommends = getAlbumRecommends(req.params.albumId);

                                recommends.then(function (recommends) {

                                    const comments = getAlbumComments(req.params.albumId);

                                    comments.then(function (comments) {

                                        console.log(newRatings);
                                        console.log(albumData);
                                        console.log(remembereds);
                                        console.log(recommends);
                                        console.log(albumRatingData);
                                        res.render("album/album", {
                                            albumData,
                                            albumRatingData,
                                            newRatings,
                                            remembereds,
                                            recommends,
                                            users,
                                            oldRatings,
                                            comments
                                        });
                                    });
                                });
                            });
                        });
                    });
                });
            });
        });


    } catch (err) {
        console.log(err);
        return null;
    }


});


app.get("/login", (req, res) => {

    console.log("login");

    try {

        const users = getAllUsers();

        users.then(function (users) {
            console.log(users);
            res.render("login/login", { users });
        });
    } catch (err) {
        console.log(err);
        return null;
    }
});


app.get("/user/:userId", async (req, res) => {



    try {

        let seed = getRandomSeed() * randomizer;

        const user = await getUserData(req.params.userId);
        const ratedAlbums = await getUserRatings(req.params.userId, 1, 40, "RAND(" + seed + ")", "ASC");
        // const rememberedAlbums = getRememberedAlbums(req.params.userId);

        console.log(user);
        console.log(ratedAlbums);

        res.render("user/user", { user, ratedAlbums, seed });

    } catch (err) {
        console.log(err);
        return null;
    }
});


app.get("/edit/:albumId", async (req, res) => {

    try {

        const albumData = getAlbumData(req.params.albumId);

        albumData.then(function (albumData) {

            console.log(albumData);
            res.render("edit/edit", {
                albumData
            });
        });

    } catch (err) {
        console.log(err);
        return null;
    }

});


app.get("/api/loadUserAlbums", async (req, res) => {

    try {
        res.setHeader("Content-Type", "application/json");

        let page = req.query.p;
        let userId = req.query.userId;
        let orderBy = req.query.orderBy;
        let orderDir = req.query.orderDir;

        const ratedAlbums = await getUserRatings(userId, page, 40, orderBy, orderDir);
        // const rememberedAlbums = getRememberedAlbums(req.params.userId);

        console.log(ratedAlbums);
        res.send(ratedAlbums)

    } catch (err) {
        console.log(err);
        return null;
    }
});







// API

const clientId = process.env.CLIENT_ID;
const clientSecret = process.env.CLIENT_SECRET;

var { Client } = require("spotify-api.js");
var client = Client.create({
    token: {
        clientID: clientId, // Your spotify application client id.
        clientSecret: clientSecret, // Your spotify application client secret.
    },
    onRefresh() {
        console.log(`Token has been refreshed. New token: ${client.token}!`);
    },
    retryOnRateLimit: true,
    cacheSettings: true
});


app.get("/api/getAccessToken", async (req, res) => {
    try {
        res.setHeader("Content-Type", "text/plain");

        console.log((await client).token);

        res.send((await client).token);

    } catch (err) {
        console.log(err);
    }
});

app.post("/api/insertAlbum", async (req, res) => {

    console.log(req.body);

    if (!checkPassword(req.body.userId, decrypt(req.body.sessionToken))) {

        res.setHeader("Content-Type", "text/plain");
        res.send("Unauthorized");
        return;
    }

    // Create some JSON data
    let response = insertAlbum(req.body);

    response.then(function (response) {
        console.log(response)
        res.setHeader("Content-Type", "text/plain");
        res.send(response);
    });
});




app.post("/api/rateAlbum", (req, res) => {

    console.log(req.body);

    if (checkPassword(req.body.userId, decrypt(req.body.sessionToken))) {

        // Create some JSON data
        removeRemember(req.body.albumId, req.body.userId);
        let response = rateAlbum(req.body);

        response.then(function (response) {
            console.log(response)
            res.setHeader("Content-Type", "text/plain");
            res.send(response);
        });
    }
    else {
        console.log("Access denied for " + req.body.userId);

        res.setHeader("Content-Type", "text/plain");
        res.status(401);
        res.send("Wrong password");
    }
});




app.post("/api/rememberAlbum", async (req, res) => {

    if (!checkPassword(req.body.userId, decrypt(req.body.sessionToken))) {

        res.setHeader("Content-Type", "text/plain");
        res.send("Unauthorized");
        return;
    }

    // Create some JSON data
    let response = rememberAlbum(req.body);

    response.then(function (response) {
        console.log(response)
        res.setHeader("Content-Type", "text/plain");
        res.send(response);
    });
});





app.get("/api/searchAlbum", async (req, res) => {
    try {
        res.setHeader("Content-Type", "application/json");

        let items = await searchAlbums(req.query.q, req.query.p, req.query.n);

        // console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }
});








app.get("/api/loadAlbums", async (req, res) => {
    try {
        res.setHeader("Content-Type", "application/json");

        let page = req.query.p;

        const items = await getQuery(page, 40, req.query.orderBy, req.query.orderDir);

        // console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }
});


app.post("/api/recommendAlbum", async (req, res) => {
    try {


        if (!checkPassword(req.body.userId, decrypt(req.body.sessionToken))) {

            res.setHeader("Content-Type", "text/plain");
            res.send("Unauthorized");
            return;
        }

        res.setHeader("Content-Type", "application/json");

        const items = await recommendAlbum(req.body);

        console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }
});





app.post("/api/updateAlbum", async (req, res) => {

    console.log(req.body);

    // Create some JSON data
    let response = editAlbum(req.body);

    response.then(function (response) {
        console.log(response)
        res.setHeader("Content-Type", "text/plain");
        res.sendStatus(response);
    });
});


async function editAlbum(json) {

    try {
        let albumId = json.albumId;

        // Update album
        await conn.then(async function (conn) {

            let sql = "UPDATE album SET " +
                "albumName = '" + json.albumName + "', " +
                "releaseDate = '" + json.releaseDate + "', " +
                "coverLink = '" + json.coverLink + "', " +
                "genres = '" + json.genres + "' " +
                "WHERE id = " + albumId + ";";

            return conn.query(sql);

        });


        // Delete all artists from this album
        await conn.then(async function (conn) {

            let sql = "DELETE FROM albumToArtist WHERE albumId = " + albumId + ";";

            console.log(sql);

            return conn.query(sql);
        });

        for (let artist of json.artists) {

            // search for artist in db
            var artistId = (await conn.then(async function (conn) {

                let sql = "SELECT id FROM artist WHERE artistName = '" + artist + "';";

                // console.log(sql);

                return conn.query(sql);

            }))[0];

            // console.log(artistId);

            // if not found, add them
            if (!artistId) {
                console.log("artist not found");

                artistId = (await conn.then(async function (conn) {

                    let sql = "INSERT INTO artist(artistName) VALUES('" + artist + "');";

                    console.log(sql);

                    return conn.query(sql, { title: 'test' }, function (err, result, fields) {
                        return result;
                    });

                })).insertId;

                console.log(artistId);
            } else {
                artistId = artistId.id;
            }

            // connect them with the album
            conn.then(async function (conn) {

                let sql = "INSERT INTO albumToArtist(albumId, artistId) VALUES(" + albumId + ", " + artistId + ");";

                console.log(sql);

                return conn.query(sql);
            }).then();

        }

        return 200;

    } catch (err) {
        return err;
    }

}

app.get("/logs", (req, res) => {

    const items = getLatestRatingsAndComments(1, 40);

    items.then(function (items) {
        console.log(items);
        res.render("logs/logs", { items });
    });
});


app.get("/api/loadLogAlbums", async (req, res) => {

    try {
        res.setHeader("Content-Type", "application/json");

        let page = req.query.p;

        const items = await getLatestRatingsAndComments(page, 40);

        console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }

});







app.post("/api/removeRemember", async (req, res) => {

    try {
        res.setHeader("Content-Type", "application/json");

        const items = await removeRemember(req.body.albumId, req.body.userId);

        console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }

});








app.post("/api/removeRecommend", async (req, res) => {

    try {
        res.setHeader("Content-Type", "application/json");

        const items = await removeRecommend(req.body.albumId, req.body.userId);

        console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }

});









app.post("/api/login", async (req, res) => {

    if (await checkPassword(req.body.userId, req.body.password)) {

        const sessionToken = encrypt(req.body.password);

        res.setHeader("Content-Type", "text/plain");
        res.status(200);
        res.send(sessionToken);
    }


    else {
        console.log("Access denied for " + req.body.userId);

        res.setHeader("Content-Type", "text/plain");
        res.status(401);
        res.send("Wrong password");
    }

});



async function checkPassword(userId, password) {

    let sql = "SELECT * FROM user WHERE id = '" + userId + "' AND password = '" + password + "';";

    console.log(sql);

    let select = await conn.then(function (conn) {
        return conn.query(sql)
    });

    console.log(select);

    if (select.length > 0) {
        return true;
    }
    else {
        return false;
    }
}








var randomizer = getRandomSeed();


// Update normalization
const nodeCron = require('node-cron');
const { get } = require('http');

nodeCron.schedule('* * 4 * * *', async () => {


    randomizer = getRandomSeed();

    console.log("Updating normalization ...");

    try {

        let sql = `
            WITH currentRatings AS
            (SELECT score, dateOfRating, userId, normalization, albumId, rt1.id AS id
            FROM rating rt1 JOIN user ON user.id = userId WHERE
            rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId AND rt2.userId = rt1.userId))

            SELECT userId, AVG(score) AS averageUserScore FROM currentRatings GROUP BY userId;
        `

        console.log(sql);

        let averages = await conn.then(function (conn) {
            return conn.query(sql);
        });

        const globalAverage = Object.values(averages).reduce((acc, current) => acc + current.averageUserScore, 0) / Object.values(averages).length;

        averages.forEach(async (average) => {
            let sql = `UPDATE user SET normalization = ${globalAverage} / ${average.averageUserScore}  WHERE id = ${average.userId};`;

            console.log(sql);

            await conn.then(function (conn) {
                return conn.query(sql);
            });
        });

    } catch (err) {
        console.log(err);
    }

});




app.get("/users", async (req, res) => {

    let users = getUsers();

    users.then(function (users) {
        console.log(users);
        res.render("users/users", { users });
    });
});






app.get("/artists", async (req, res) => {

    let seed = getRandomSeed() * randomizer;

    let artists = getArtists(1, 40, "RAND(" + seed + ")", "ASC");

    artists.then(function (artists) {
        console.log(artists);
        res.render("artists/artists", { artists, seed });
    });
});


app.get("/api/loadArtists", async (req, res) => {

    try {
        res.setHeader("Content-Type", "application/json");

        let artists = await getArtists(req.query.p, 40, req.query.orderBy, req.query.orderDir);

        console.log(artists);

        res.send(artists);

    } catch (err) {
        console.log(err);
    }


});







app.get("/artist/:artistId", async (req, res) => {

    let seed = getRandomSeed() * randomizer;

    let artistId = req.params.artistId;

    let artistData = getArtistData(artistId);

    let albums = getArtistAlbums(artistId, 1, 40, "RAND(" + seed + ")", "ASC");

    artistData.then(function (artistData) {

        albums.then(function (albums) {
            console.log(albums);
            res.render("artist/artist", { artistData, albums, seed });
        });
    });
});




app.get("/api/loadArtistAlbums", async (req, res) => {

    try {
        res.setHeader("Content-Type", "application/json");

        let page = req.query.p;
        let orderBy = req.query.orderBy;
        let orderDir = req.query.orderDir;
        let artistId = req.query.artistId;

        let artistAlbums = await getArtistAlbums(artistId, page, 40, orderBy, orderDir);

        console.log(artistAlbums);

        res.send(artistAlbums);

    } catch (err) {
        console.log(err);
    }

});





app.get("/api/loadUserRemembers", async (req, res) => {

    try {
        res.setHeader("Content-Type", "application/json");

        let page = req.query.p;
        let userId = req.query.userId;
        let orderBy = req.query.orderBy;
        let orderDir = req.query.orderDir;

        const rememberdAlbums = await getUserRemembers(userId, page, 40, orderBy, orderDir);

        console.log(rememberdAlbums);
        res.send(rememberdAlbums)

    } catch (err) {
        console.log(err);
        return null;
    }
});






app.get("/api/loadUserRecommends", async (req, res) => {

    try {
        res.setHeader("Content-Type", "application/json");

        let page = req.query.p;
        let userId = req.query.userId;
        let orderBy = req.query.orderBy;
        let orderDir = req.query.orderDir;

        const recommendedAlbums = await getUserRecommends(userId, page, 40, orderBy, orderDir);

        console.log(recommendedAlbums);
        res.send(recommendedAlbums)

    } catch (err) {
        console.log(err);
        return null;
    }
});






function getRandomSeed() {
    return Math.floor(Math.random() * 100);
}

const NodeRSA = require('node-rsa');

const encryptor = new NodeRSA.default();
encryptor.importKey(process.env.RSA_PUB, 'public');

const decryptor = new NodeRSA.default();
decryptor.importKey(process.env.RSA_PRIV, 'private');

function encrypt(userId) {

    // Encrypt a string using the public key
    const encrypted = encryptor.encrypt(userId, 'base64');
    console.log("Encrypted: " + encrypted);
    return encrypted;

}

function decrypt(encrypted) {
    console.log(decryptor.decrypt(encrypted, 'utf8'));

    return decryptor.decrypt(encrypted, 'utf8');

}




function getAlbumComments(albumId) {

    return conn.then(async function (conn) {
        return await conn.query("SELECT date, userId, userName AS name, text FROM comment JOIN user ON user.id = comment.userId WHERE albumId = " + albumId + " ORDER BY date ASC;")
    });

}



app.post("/api/commentAlbum", (req, res) => {

    console.log(req.body);

    if (checkPassword(req.body.userId, decrypt(req.body.sessionToken))) {

        // Create some JSON data
        let response = commentAlbum(req.body);

        response.then(function (response) {
            console.log(response)
            res.setHeader("Content-Type", "text/plain");
            res.send(response);
        });
    }
    else {
        console.log("Access denied for " + req.body.userId);

        res.setHeader("Content-Type", "text/plain");
        res.status(401);
        res.send("Wrong password");
    }
});






app.get("/stats", (req, res) => {

    console.log("login");

    try {

        const users = getAllUsers();

        users.then(function (users) {
            console.log(users);
            res.render("stats/stats", { users });
        });
    } catch (err) {
        console.log(err);
        return null;
    }
});














































async function getQuery(page, results, orderBy, orderDir) {

    try {

        // Also get unrated albums

        let sql = `
            WITH currentRatings AS
            (SELECT score, dateOfRating, userId, normalization, albumId, rt1.id AS id
            FROM rating rt1 JOIN user ON user.id = userId WHERE
            rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId AND rt2.userId = rt1.userId))

            (SELECT album.id AS albumId, albumName,
            JSON_ARRAYAGG(DISTINCT artist.artistName ORDER BY albumToArtist.id) AS artists,
            JSON_ARRAYAGG(DISTINCT artist.id ORDER BY albumToArtist.id) AS artistIds,
            coverLink, releaseDate, genres, addedDate,

            -- fair average
            IF(COUNT(DISTINCT currentRatings.userId) > 2, SUM(CASE WHEN album.id = currentRatings.albumId THEN user.normalization * 
            currentRatings.score END)/COUNT(currentRatings.id), NULL) AS fairAverageRating,

            -- average
            AVG(CASE WHEN album.id = currentRatings.albumId THEN currentRatings.score END) AS averageRating,

            -- controversy
            IF(COUNT(DISTINCT currentRatings.userId) > 1, POWER(VARIANCE(otherRating.score)/(SELECT MAX(var) as maxVariance
            FROM (SELECT VARIANCE(score) AS var
            FROM currentRatings GROUP BY albumId) AS variances), 1/2.5), NULL) AS controversy

            
            FROM album JOIN albumToArtist ON album.id = albumToArtist.albumId
            JOIN artist ON artist.id = albumToArtist.artistId

            LEFT JOIN currentRatings ON currentRatings.albumId = album.id
            LEFT JOIN user ON currentRatings.userId = user.id
            LEFT JOIN currentRatings AS otherRating ON album.id = otherRating.albumId
            GROUP BY album.id
            HAVING ${orderBy} IS NOT NULL
            ORDER BY releaseDate ASC)
            ORDER BY ${orderBy} ${orderDir} LIMIT ${(page - 1) * results}, ${results};
            `;

        console.log(sql);

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}



async function getAlbumData(albumId) {

    try {

        let sql = `        
            SELECT album.id, albumName,
            JSON_ARRAYAGG(DISTINCT artist.artistName ORDER BY albumToArtist.id) AS artists,
            JSON_ARRAYAGG(DISTINCT artist.id ORDER BY albumToArtist.id) AS artistIds,
            coverLink, releaseDate, genres, addedDate

            FROM album
            JOIN albumToArtist ON album.id = albumToArtist.albumId
            JOIN artist ON artist.id = artistId

            WHERE album.id = ${albumId}
            ;
            `

        console.log(sql);

        // get average score

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}



async function getAlbumRatingData(albumId) {

    try {

        let sql = `
            WITH currentRatings AS (
                SELECT score, dateOfRating AS date, userId, normalization, albumId, rt1.id AS id 
                FROM rating rt1 JOIN user ON user.id = userId WHERE 
                rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId  AND rt2.userId = rt1.userId)
            ),
            otherRating AS (
                SELECT score, MAX(dateOfRating) AS date, userId, normalization, albumId, rating.id AS id
                FROM rating JOIN user ON user.id = userId GROUP BY userId, albumId
            )

            -- controversy
            SELECT IF(COUNT(DISTINCT currentRatings.userId) > 1, POWER(VARIANCE(otherRating.score)/
            (SELECT MAX(var) AS maxVariance FROM (SELECT VARIANCE(score) AS var 
            FROM rating GROUP BY albumId) AS variances), 1/2.5), NULL) AS controversy,

            -- average
            AVG(currentRatings.score) AS averageRating,

            -- fair average
            IF(COUNT(DISTINCT currentRatings.userId) > 2, SUM(CASE WHEN album.id = currentRatings.albumId THEN user.normalization *
            currentRatings.score END)/COUNT(currentRatings.id), NULL) AS fairAverageRating

            FROM album
            JOIN albumToArtist ON album.id = albumToArtist.albumId
            JOIN artist ON artist.id = artistId
            JOIN currentRatings ON currentRatings.albumId = album.id

            LEFT OUTER JOIN user ON currentRatings.userId = user.id
            LEFT OUTER JOIN otherRating ON otherRating.albumId = album.id
            WHERE album.id = ${albumId}
            ;
            `

        console.log(sql);

        // get average score

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}


async function getNewestAlbumRatings(albumId) {

    try {



        let sql = `
                SELECT r.score AS score, r.dateOfRating AS dateOfRating, r.albumId AS albumId, userName, r.userId
                FROM rating r
        JOIN(
            SELECT albumId, userid, MAX(dateOfRating) AS maxDate
                    FROM rating
                    GROUP BY albumId, userid
        ) sub
                ON r.albumId = sub.albumId AND r.userid = sub.userid AND r.dateOfRating = sub.maxDate
                JOIN user ON r.userid = user.id
                WHERE r.albumId = ${albumId}
                ORDER BY r.dateOfRating DESC;
        `;

        console.log(sql);

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}


async function getAllAlbumRatings(albumId) {

    try {

        let sql = "SELECT album.id, score, dateOfRating, userName, userId " +
            "FROM album " +
            "LEFT OUTER JOIN rating ON album.id = albumId " +
            "JOIN user ON user.id = userId " +
            "WHERE album.id = " + albumId + " " +
            "AND dateOfRating NOT IN (SELECT MAX(dateOfRating) FROM rating WHERE albumId = " + albumId + " AND userid" +
            " = user.id) " +
            "ORDER BY dateOfRating DESC;"

        console.log(sql);

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}


async function getAlbumRemembereds(albumId) {

    try {

        let sql = "SELECT userName, userId " +
            "FROM remember " +
            "JOIN user ON user.id = userId " +
            "WHERE albumId = " + albumId + ";"

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}


async function getAlbumRecommends(albumId) {

    try {

        let sql = "SELECT recommender.userName AS recommenderName, recommender.id AS recommenderId, " +
            "recommendee.userName AS recommendeeName, recommendee.id AS recommendeeId " +
            "FROM recommend " +
            "JOIN user recommender ON recommender.id = recommenderId " +
            "JOIN user recommendee ON recommendee.id = recommendeeId " +
            "WHERE albumId = " + albumId + ";"

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}


async function getAllUsers() {

    try {

        let sql = "SELECT id, username FROM user";

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }
}




async function insertAlbum(json) {

    try {

        // Album

        let sql = "INSERT INTO album (albumName, releaseDate, genres, coverLink, userAdded, controversy, addedDate) " +
            "VALUES ('" + json.albumName + "', '" + json.releaseDate + "', '" + json.genres + "', '" + json.coverLink
            + "', '" + json.userId + "', NULL, NOW());";

        console.log(sql);

        var albumId = (await conn.then(async function (conn) {
            return await conn.query(sql, { title: 'test' }, function (err, result, fields) {
                return result;
            });
        })).insertId;


        // Rating

        if (json.rating) {
            let sql = "INSERT INTO rating (userId, albumId, score, dateOfRating) " +
                "VALUES (" + json.userId + ", " + albumId + ", " + json.rating + ", NOW());";

            console.log(sql);

            await conn.then(function (conn) {
                return conn.query(sql);
            });
        }

        // Remember

        if (json.remember) {
            let sql = "INSERT INTO remember (userId, albumId) " +
                "VALUES (" + json.userId + ", " + albumId + ");";

            console.log(sql);

            await conn.then(function (conn) {
                return conn.query(sql);
            });
        }


        // Artists

        for (let i = 0; i < Object.keys(json.artists).length; i++) {
            let sql = "SELECT artistName, id FROM artist WHERE artistName = '" + json.artists[i] + "';";

            console.log(sql);

            let select = await conn.then(function (conn) {
                return conn.query(sql)
            });

            // onsole.log(select);

            if (select.length == 0) {
                let sql = "INSERT INTO artist (artistName) VALUES ('" + json.artists[i] + "');";

                console.log(sql);

                var artistId = (await conn.then(async function (conn) {
                    return await conn.query(sql, { title: 'test' }, function (err, result, fields) {
                        return result;
                    });
                })).insertId;

            } else {
                var artistId = select[0].id;
            }

            sql = "INSERT INTO albumToArtist (artistId, albumId) VALUES (" + artistId + "," + albumId + ");";

            console.log(sql);

            await conn.then(function (conn) {
                return conn.query(sql)
            });

        }
        return "400";

    } catch
    (err) {

        console.log(err);
        return "401";

    }
}



async function rateAlbum(json) {

    try {

        console.log(json);
        console.log(json.rating);

        await conn.then(async function (conn) {
            // Rating

            if (json.rating) {

                sql = "DELETE FROM recommend WHERE albumId = " + json.albumId + " AND recommendeeId = " + json.userId + ";";

                conn.query(sql);


                sql = "INSERT INTO rating (userId, albumId, score, dateOfRating) " +
                    "VALUES (" + json.userId + ", " + json.albumId + ", " + json.rating + ", NOW());";

                return conn.query(sql);

            }
        });


        return "400";

    } catch (err) {

        console.log(err);
        return "401";

    }
}




async function rememberAlbum(json) {

    try {

        console.log(json);

        await conn.then(async function (conn) {

            let sql = "INSERT INTO remember (userId, albumId) " +
                "VALUES (" + json.userId + ", " + json.albumId + ");";

            return conn.query(sql);

        });


        return "400";

    } catch (err) {

        console.log(err);
        return "401";

    }
}




async function searchAlbums(query, page, numOfAlbums) {

    try {

        let allItems = await conn.then(async function (conn) {

            let sql =
                "SELECT albumName, coverLink, albumId, albumToArtist.id, " +
                "JSON_ARRAYAGG(artistName ORDER BY albumToArtist.id) AS artists FROM album " +
                "JOIN albumToArtist ON albumId = album.id " +
                "JOIN artist ON artistId = artist.id " +
                "WHERE " +
                "(MATCH(albumName) AGAINST('" + query + "' IN NATURAL LANGUAGE MODE) > 1.5) " +
                "OR (MATCH(artistName) AGAINST('" + query + "' IN NATURAL LANGUAGE MODE) > 1.5) " +
                //"OR levenshtein(albumName, '" + query + "') <= 1 " +
                //"OR levenshtein(artistName, '" + query + "') <= 1 " +
                //"SOUNDEX(albumName) = SOUNDEX('" + query + "') " +
                //"OR SOUNDEX(artistName) = SOUNDEX('" + query + "') " +
                //"albumName LIKE '%" + query + "%' " +
                "OR albumName LIKE '%" + query + "%' " +
                "OR artistName LIKE '%" + query + "%' " +
                "GROUP BY albumId " +
                // "LIMIT " + 5 * page + ", 5" +
                ";"

            console.log(sql);

            return conn.query(sql);
        });

        let selection = allItems.slice(numOfAlbums * page, numOfAlbums * (Number(page) + 1));

        console.log(selection);

        selection.forEach((album) => {
            album.internal_src = true;
        })

        if (selection.length < numOfAlbums) {
            // fetch rest from spotify, mark them as from spotify

            let offset = 0;
            let limit = numOfAlbums - selection.length;

            if (page * numOfAlbums > allItems.length) {
                offset = page * numOfAlbums - allItems.length;
            }

            for (let i = 0; i < 5; i++) {
                try {
                    await fetch("https://api.spotify.com/v1/search?q=" + query +
                        "&type=album&offset=" + offset + "&limit=" + limit,
                        {
                            method: 'GET', headers: {
                                "Content-Type": "application/json",
                                "Authorization": "Bearer " + (await client).token
                            }
                        }).then(response => response.json()).then(function (json) {

                            json.albums.items.forEach(function (album) {

                                let new_item = {
                                    albumName: album.name,
                                    coverLink: album.images[1].url,
                                    albumId: album.id,
                                    artists: [album.artists[0].name],
                                    internal_src: false
                                };

                                selection.push(new_item);

                            })
                        });

                    break;

                } catch (err) {
                    console.log("refreshing token ...");

                    //(await client).token = (await client).auth.getApiToken(clientId, clientSecret);

                    client = Client.create({
                        token: {
                            clientID: clientId, // Your spotify application client id.
                            clientSecret: clientSecret, // Your spotify application client secret.
                        },
                        onRefresh() {
                            console.log(`Token has been refreshed. New token: ${client.token}!`);
                        },
                        retryOnRateLimit: true,
                        cacheSettings: true
                    });
                }
            }

            console.log(selection);

        }

        return selection;

    } catch (err) {

        console.log(err);
        return "401";

    }
}




async function getUserData(userId) {

    try {

        let sql = `
            WITH currentRatings AS(
            SELECT score, dateOfRating AS date, userId, normalization, albumId, rt1.id AS id 
                FROM rating rt1 JOIN user ON user.id = userId WHERE 
                rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId  AND rt2.userId = rt1.userId)
            ),
            firstRatings AS(
                SELECT score, MIN(dateOfRating) AS date, userId, normalization, albumId, rating.id AS id
                FROM rating JOIN user ON user.id = userId GROUP BY userId, albumId HAVING date > DATE_SUB(NOW(), INTERVAL 14 DAY)
            )

            SELECT user.id AS id, userName,
            AVG(currentRatings.score) AS averageRating, COUNT(DISTINCT currentRatings.id) AS numberOfRatings,
                VARIANCE(currentRatings.score) AS variance, COUNT(DISTINCT firstRatings.id) AS activity
            FROM user
            JOIN currentRatings
            ON currentRatings.userId = user.id
            LEFT OUTER JOIN firstRatings
            ON firstRatings.userId = user.id
            WHERE user.id = ${userId}
            GROUP BY user.id
            ;
        `

        console.log(sql);

        return await conn.then(async function (conn) {
            return await conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}


async function getUserRatings(userId, page, results, orderBy, orderDir) {

    try {

        let sql =
            "(SELECT sq.albumId, sq.albumName, rating.score AS userRating, " +
            "sq.artists, sq.artistIds, sq.coverLink, sq.releaseDate, sq.genres, rating.dateOfRating, sq.controversy, " +
            "sq.fairAverageRating, sq.averageRating " +

            "FROM (" + (
                "SELECT album.id AS albumId, albumName, coverLink, releaseDate, genres, " +
                "JSON_ARRAYAGG(DISTINCT artist.artistName ORDER BY albumToArtist.id) AS artists, " +
                "JSON_ARRAYAGG(DISTINCT artist.id ORDER BY albumToArtist.id) AS artistIds, currentRatings.id AS id, " +


                // controversy
                "IF(COUNT(currentRatings.userId) > 1, POWER(VARIANCE(currentRatings.score) / (SELECT MAX(var) " +
                "AS maxVariance FROM (SELECT VARIANCE(score) AS var " +
                "FROM rating GROUP BY albumId) AS variances), 1/2.5), NULL) AS controversy, " +
                //"1 AS controversy, " +


                // average
                "AVG(currentRatings.score) AS averageRating, " +


                // fair average
                "IF(COUNT(DISTINCT currentRatings.userId) > 2, SUM(CASE WHEN album.id = currentRatings.albumId " +
                "THEN currentRatings.normalization * " +
                "currentRatings.score END)/COUNT(currentRatings.id), NULL) AS fairAverageRating " +
                //"1 AS fairAverageRating " +



                "FROM album " +
                "JOIN albumToArtist ON album.id = albumToArtist.albumId " +
                "JOIN artist ON artist.id = artistId " +
                "JOIN " + (
                    "(SELECT score, dateOfRating AS date, userId, normalization, albumId, rt1.id AS id " +
                    "FROM rating rt1 JOIN user ON user.id = userId WHERE " +
                    "rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId  AND rt2.userId = rt1.userId)) currentRatings ") +
                "ON currentRatings.albumId = album.id " +
                "GROUP BY album.id "
            ) + ") sq " +
            "JOIN rating ON rating.albumId = sq.albumId " +

            "WHERE rating.userId = " + userId + " " +
            "AND rating.dateOfRating = (SELECT MAX(dateOfRating) FROM rating WHERE albumId = sq.albumId AND userId = " + userId + ") " +
            "HAVING " + orderBy + " IS NOT NULL " +
            "ORDER BY sq.releaseDate ASC) " +
            "ORDER BY " + orderBy + " " + orderDir + " LIMIT " + ((page - 1) * results) + ", " + results +
            ";"

        console.log(sql);

        return await conn.then(async function (conn) {
            return await conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}





async function recommendAlbum(json) {

    try {

        console.log(json);

        // TODO Check if already recommended, if so delete



        await conn.then(async function (conn) {

            let sql = "SELECT * FROM recommend WHERE recommenderId = " + json.recommenderId + " AND recommendeeId = " + json.recommendeeId + " AND albumId = " + json.albumId + ";";

            if ((await conn.query(sql)).length > 0) {

                let sql = "DELETE FROM recommend WHERE recommenderId = " + json.recommenderId + " AND recommendeeId = " + json.recommendeeId + " AND albumId = " + json.albumId + ";";

                return conn.query(sql);

            }
            else {

                let sql = "INSERT INTO recommend (recommenderId, recommendeeId, albumId) " +
                    "VALUES (" + json.recommenderId + ", " + json.recommendeeId + ", " + json.albumId + ");";

                return conn.query(sql);
            }

        });


        return "400";

    } catch (err) {

        console.log(err);
        return "401";

    }
}





async function getLatestRatingsAndComments(page, results) {

    try {

        let sql = `
            WITH subquery AS (SELECT JSON_ARRAYAGG(DISTINCT artist.artistName ORDER BY albumToArtist.id) AS artists,
            JSON_ARRAYAGG(DISTINCT artist.id ORDER BY albumToArtist.id) AS artistIds,
            album.id AS albumId, albumName, genres, releaseDate, coverLink
            FROM album JOIN albumToArtist ON album.id = albumId
            JOIN artist ON artist.id = artistId
            GROUP BY album.id)
        
            (SELECT subquery.albumId AS albumId, subquery.albumName AS albumName, dateOfRating AS date,
            score, Null as text, coverLink, releaseDate, genres, userName, artists, artistIds FROM subquery

            JOIN rating ON rating.albumId = subquery.albumId
            JOIN user ON user.id = userId

            UNION

            SELECT subquery.albumId AS albumId, subquery.albumName AS albumName, date,
            Null as score, text, coverLink, releaseDate, genres, userName, artists, artistIds FROM subquery

            JOIN comment ON comment.albumId = subquery.albumId
            JOIN user ON user.id = userId
            ORDER BY releaseDate ASC
            )
            ORDER BY date DESC LIMIT ${(page - 1) * results}, ${results};
            `;

        console.log(sql);

        return await conn.then(function (conn) {
            return conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }
}








async function removeRemember(albumId, userId) {

    try {

        await conn.then(async function (conn) {

            let sql = "DELETE FROM remember WHERE userId = '" + userId + "' " +
                "AND albumId = '" + albumId + "';";

            return conn.query(sql);

        });


        return "400";

    } catch (err) {

        console.log(err);
        return "401";

    }

}















async function removeRecommend(albumId, userId) {

    try {

        await conn.then(async function (conn) {

            let sql = "DELETE FROM recommend WHERE recommendeeId = '" + userId + "' " +
                "AND albumId = '" + albumId + "';";

            return conn.query(sql);

        });


        return "400";

    } catch (err) {

        console.log(err);
        return "401";

    }

}








function getUsers() {

    return conn.then(function (conn) {
        return conn.query("SELECT * FROM user;");
    });
}




function getArtists(page, results, orderBy, orderDir) {

    let sql = `
        SELECT artistName, 
        AVG(score) * (1.3 - POWER(1.05, -COUNT(DISTINCT rating.id))) AS calcScore,
        AVG(score) AS averageRating, artist.id AS artistId,
        genres, coverLink FROM artist
        JOIN albumToArtist ON albumToArtist.artistId = artist.id
        JOIN album ON album.id = albumToArtist.albumId
        JOIN (
            SELECT score, MAX(dateOfRating) AS date, userId, normalization, albumId, rating.id AS id
            FROM rating JOIN user ON user.id = userId GROUP BY userId, albumId
        ) rating ON rating.albumId = album.id
        GROUP BY artist.id
        ORDER BY ${orderBy} ${orderDir}
        LIMIT ${(page - 1) * results}, ${results};
    `;


    return conn.then(function (conn) {
        return conn.query(sql);
    });
}





function getArtistData(id) {

    let sql = `
        SELECT artist.id AS artistId, artistName, 
        AVG(score) * (1.3 - POWER(1.05, -COUNT(DISTINCT rating.id))) AS calcScore,
        AVG(score) AS averageRating, COUNT(DISTINCT album.id) AS numberOfAlbums,
        genres, coverLink 
        FROM artist 
        LEFT JOIN albumToArtist ON albumToArtist.artistId = artist.id 
        LEFT JOIN album ON album.id = albumToArtist.albumId 
        LEFT JOIN (
            SELECT score, MAX(dateOfRating) AS date, userId, normalization, albumId, rating.id AS id 
            FROM rating 
            JOIN user ON user.id = userId 
            GROUP BY userId, albumId
        ) rating ON rating.albumId = album.id 
        WHERE artist.id = ${id} 
        GROUP BY artist.id;
    `;

    console.log(sql);


    return conn.then(function (conn) {
        return conn.query(sql);
    });
}






function getArtistAlbums(artistId, page, results, orderBy, orderDir) {


    let sql = `
        WITH currentRatings AS
        (SELECT score, dateOfRating AS date, userId, normalization, albumId, rt1.id AS id
        FROM rating rt1 JOIN user ON user.id = userId WHERE
        rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId AND rt2.userId = rt1.userId))
        


        (SELECT sq.albumId, sq.albumName,
        sq.artists, sq.artistIds, sq.coverLink, sq.releaseDate, sq.genres, sq.controversy,
        sq.fairAverageRating, sq.averageRating

        FROM (
            SELECT album.id AS albumId, albumName, coverLink, releaseDate, genres, 
            JSON_ARRAYAGG(DISTINCT artist.artistName ORDER BY albumToArtist.id) AS artists,
            JSON_ARRAYAGG(DISTINCT artist.id ORDER BY albumToArtist.id) AS artistIds,


            -- controversy
            IF(COUNT(currentRatings.userId) > 1, POWER(VARIANCE(currentRatings.score) / (SELECT MAX(var)
            AS maxVariance FROM (SELECT VARIANCE(score) AS var
            FROM rating GROUP BY albumId) AS variances), 1/2.5), NULL) AS controversy,
            -- 1 AS controversy,


            -- average
            AVG(currentRatings.score) AS averageRating,


            -- fair average
            IF(COUNT(DISTINCT currentRatings.userId) > 2, SUM(CASE WHEN album.id = currentRatings.albumId
            THEN currentRatings.normalization *
            currentRatings.score END)/COUNT(currentRatings.id), NULL) AS fairAverageRating
            -- 1 AS fairAverageRating



            FROM album
            LEFT JOIN albumToArtist ON album.id = albumToArtist.albumId
            LEFT JOIN artist ON artist.id = artistId
            LEFT JOIN currentRatings ON currentRatings.albumId = album.id
            GROUP BY albumId
        ) sq

        WHERE sq.artistIds REGEXP '[[:<:]]${artistId}[[:>:]]'
        HAVING ${orderBy} IS NOT NULL
        ORDER BY sq.releaseDate ASC)
        ORDER BY ${orderBy} ${orderDir} LIMIT ${((page - 1) * results)}, ${results}
        ;`;

    console.log(sql);


    return conn.then(function (conn) {
        return conn.query(sql);
    });
}




async function getUserRemembers(userId, page, results, orderBy, orderDir) {

    try {

        let sql =
            "(SELECT sq.albumId, sq.albumName, " +
            "sq.artists, sq.artistIds, sq.coverLink, sq.releaseDate, sq.genres, sq.controversy, " +
            "sq.fairAverageRating, sq.averageRating " +

            "FROM (" + (
                "SELECT album.id AS albumId, albumName, coverLink, releaseDate, genres, " +
                "JSON_ARRAYAGG(DISTINCT artist.artistName ORDER BY albumToArtist.id) AS artists, " +
                "JSON_ARRAYAGG(DISTINCT artist.id ORDER BY albumToArtist.id) AS artistIds, " +


                // controversy
                "IF(COUNT(currentRatings.userId) > 1, POWER(VARIANCE(currentRatings.score) / (SELECT MAX(var) " +
                "AS maxVariance FROM (SELECT VARIANCE(score) AS var " +
                "FROM rating GROUP BY albumId) AS variances), 1/2.5), NULL) AS controversy, " +
                //"1 AS controversy, " +


                // average
                "AVG(currentRatings.score) AS averageRating, " +


                // fair average
                "IF(COUNT(DISTINCT currentRatings.userId) > 2, SUM(CASE WHEN album.id = currentRatings.albumId " +
                "THEN currentRatings.normalization * " +
                "currentRatings.score END)/COUNT(currentRatings.id), NULL) AS fairAverageRating " +
                //"1 AS fairAverageRating " +



                "FROM album " +
                "JOIN albumToArtist ON album.id = albumToArtist.albumId " +
                "JOIN artist ON artist.id = artistId " +
                "JOIN " + (
                    "(SELECT score, dateOfRating AS date, userId, normalization, albumId, rt1.id AS id " +
                    "FROM rating rt1 JOIN user ON user.id = userId WHERE " +
                    "rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId AND rt2.userId = rt1.userId)) currentRatings ") +
                "ON currentRatings.albumId = album.id " +
                "GROUP BY currentRatings.albumId "
            ) + ") sq " +
            "JOIN remember ON remember.albumId = sq.albumId " +

            "WHERE remember.userId = " + userId + " " +
            "GROUP BY sq.albumId " +
            "HAVING " + orderBy + " IS NOT NULL " +
            "ORDER BY sq.releaseDate ASC) " +
            "ORDER BY " + orderBy + " " + orderDir + " LIMIT " + ((page - 1) * results) + ", " + results + " " +
            ";"

        console.log(sql);

        return await conn.then(async function (conn) {
            return await conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}











async function getUserRecommends(userId, page, results, orderBy, orderDir) {

    try {

        let sql =
            "(SELECT sq.albumId, sq.albumName, " +
            "sq.artists, sq.artistIds, sq.coverLink, sq.releaseDate, sq.genres, sq.controversy, " +
            "sq.fairAverageRating, sq.averageRating " +

            "FROM (" + (
                "SELECT album.id AS albumId, albumName, coverLink, releaseDate, genres, " +
                "JSON_ARRAYAGG(DISTINCT artist.artistName ORDER BY albumToArtist.id) AS artists, " +
                "JSON_ARRAYAGG(DISTINCT artist.id ORDER BY albumToArtist.id) AS artistIds, " +


                // controversy
                "IF(COUNT(currentRatings.userId) > 1, POWER(VARIANCE(currentRatings.score) / (SELECT MAX(var) " +
                "AS maxVariance FROM (SELECT VARIANCE(score) AS var " +
                "FROM rating GROUP BY albumId) AS variances), 1/2.5), NULL) AS controversy, " +
                //"1 AS controversy, " +


                // average
                "AVG(currentRatings.score) AS averageRating, " +


                // fair average
                "IF(COUNT(DISTINCT currentRatings.userId) > 2, SUM(CASE WHEN album.id = currentRatings.albumId " +
                "THEN currentRatings.normalization * " +
                "currentRatings.score END)/COUNT(currentRatings.id), NULL) AS fairAverageRating " +
                //"1 AS fairAverageRating " +



                "FROM album " +
                "JOIN albumToArtist ON album.id = albumToArtist.albumId " +
                "JOIN artist ON artist.id = artistId " +
                "JOIN " + (
                    "(SELECT score, dateOfRating AS date, userId, normalization, albumId, rt1.id AS id " +
                    "FROM rating rt1 JOIN user ON user.id = userId WHERE " +
                    "rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId  AND rt2.userId = rt1.userId)) currentRatings ") +
                "ON currentRatings.albumId = album.id " +
                "GROUP BY currentRatings.albumId "
            ) + ") sq " +
            "JOIN recommend ON recommend.albumId = sq.albumId " +

            "WHERE recommend.recommendeeId = " + userId + " " +
            "GROUP BY sq.albumId " +
            "HAVING " + orderBy + " IS NOT NULL " +
            "ORDER BY sq.releaseDate ASC) " +
            "ORDER BY " + orderBy + " " + orderDir + " LIMIT " + ((page - 1) * results) + ", " + results + " " +
            ";"

        console.log(sql);

        return await conn.then(async function (conn) {
            return await conn.query(sql)
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}





async function commentAlbum(json) {

    try {

        console.log(json);
        console.log(json.text);

        await conn.then(async function (conn) {
            // Text

            if (json.text) {

                sql = "INSERT INTO comment (userId, albumId, text, date) " +
                    "VALUES (" + json.userId + ", " + json.albumId + ", ?, NOW());";

                return conn.query(sql, [json.text]);

            }
        });


        return "400";

    } catch (err) {

        console.log(err);
        return "401";

    }
}