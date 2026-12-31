// Import the express module
const express = require('express');

// Import the https module
const https = require('https');

// Import the fs module
const fs = require('fs');

// Import the crypto module
const crypto = require('crypto');


const path = __dirname;


const dotenv = require('dotenv')
dotenv.config({ path: path + "/../.env" });

// sql
const mariadb = require('mariadb');
const pool = mariadb.createPool({
    host: "db",
    user: "root",
    password: process.env.MYSQL_ROOT_PASSWORD,
    connectionLimit: 5,
    database: process.env.MYSQL_DATABASE
});

const conn = pool.getConnection();

ensureSessionTable().catch(console.log);


// Create an express app
const app = express();

app.set("trust proxy", 1);

// Set the port number
const port = 8000;

const SESSION_COOKIE = "session";
const SESSION_DAYS = 30;
const SESSION_MAX_AGE = SESSION_DAYS * 24 * 60 * 60 * 1000;
const COOKIE_SECURE = process.env.COOKIE_SECURE !== "false";

const SCRYPT_N = 32768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;
const SCRYPT_MAXMEM = 64 * 1024 * 1024;

ensurePasswordHashes().catch(console.log);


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
        console.log("Token has been refreshed.");
    },
    retryOnRateLimit: true,
    cacheSettings: true
});


async function proxySpotify(res, path) {
    try {
        const response = await fetch("https://api.spotify.com/v1/" + path, {
            headers: {
                "Authorization": "Bearer " + (await client).token
            }
        });

        res.setHeader("Content-Type", "application/json");
        res.status(response.status).send(await response.text());
    } catch (err) {
        console.log(err);
        res.status(500).send("Error");
    }
}


app.get("/api/spotify/album/:id", async (req, res) => {
    if (!(await getSessionUser(req))) {
        res.status(401).send("Unauthorized");
        return;
    }

    const id = String(req.params.id);
    if (!/^[a-zA-Z0-9]+$/.test(id)) {
        res.status(400).send("Bad id");
        return;
    }

    await proxySpotify(res, "albums/" + id);
});


app.get("/api/spotify/artist/:id", async (req, res) => {
    if (!(await getSessionUser(req))) {
        res.status(401).send("Unauthorized");
        return;
    }

    const id = String(req.params.id);
    if (!/^[a-zA-Z0-9]+$/.test(id)) {
        res.status(400).send("Bad id");
        return;
    }

    await proxySpotify(res, "artists/" + id);
});

app.post("/api/insertAlbum", async (req, res) => {

    const user = await getSessionUser(req);

    if (!user) {

        res.setHeader("Content-Type", "text/plain");
        res.status(401).send("Unauthorized");
        return;
    }

    req.body.userId = user.id;

    // Create some JSON data
    let response = await insertAlbum(req.body);

    console.log(response);
    res.setHeader("Content-Type", "text/plain");
    res.send(response);
});




app.post("/api/rateAlbum", async (req, res) => {

    const user = await getSessionUser(req);

    if (!user) {

        res.setHeader("Content-Type", "text/plain");
        res.status(401).send("Unauthorized");
        return;
    }

    req.body.userId = user.id;

    // Create some JSON data
    await removeRemember(req.body.albumId, user.id);
    let response = await rateAlbum(req.body);

    console.log(response);
    res.setHeader("Content-Type", "text/plain");
    res.send(response);
});




app.post("/api/rememberAlbum", async (req, res) => {

    const user = await getSessionUser(req);

    if (!user) {

        res.setHeader("Content-Type", "text/plain");
        res.status(401).send("Unauthorized");
        return;
    }

    req.body.userId = user.id;

    // Create some JSON data
    let response = await rememberAlbum(req.body);

    console.log(response);
    res.setHeader("Content-Type", "text/plain");
    res.send(response);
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


        const user = await getSessionUser(req);

        if (!user) {

            res.setHeader("Content-Type", "text/plain");
            res.status(401).send("Unauthorized");
            return;
        }

        req.body.recommenderId = user.id;

        res.setHeader("Content-Type", "application/json");

        const items = await recommendAlbum(req.body);

        console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }
});





app.post("/api/updateAlbum", async (req, res) => {

    const user = await getSessionUser(req);

    if (!user) {

        res.setHeader("Content-Type", "text/plain");
        res.status(401).send("Unauthorized");
        return;
    }

    req.body.userId = user.id;

    // Create some JSON data
    let response = await editAlbum(req.body);

    console.log(response);
    res.setHeader("Content-Type", "text/plain");
    res.status(response === 200 ? 200 : 500).send(response === 200 ? "200" : "401");
});


async function editAlbum(json) {

    try {
        let albumId = json.albumId;

        // Update album
        await conn.then(async function (conn) {

            let sql = "UPDATE album SET " +
                "albumName = ?, " +
                "releaseDate = ?, " +
                "coverLink = ?, " +
                "genres = ? " +
                "WHERE id = ?;";

            return conn.query(sql, [json.albumName, json.releaseDate, json.coverLink, json.genres, albumId]);

        });


        // Delete all artists from this album
        await conn.then(async function (conn) {

            let sql = "DELETE FROM albumToArtist WHERE albumId = ?;";

            return conn.query(sql, [albumId]);
        });

        for (let artist of json.artists) {

            // search for artist in db
            var artistId = (await conn.then(async function (conn) {

                let sql = "SELECT id FROM artist WHERE artistName = ?;";

                return conn.query(sql, [artist]);

            }))[0];

            // if not found, add them
            if (!artistId) {
                console.log("artist not found");

                artistId = (await conn.then(async function (conn) {

                    let sql = "INSERT INTO artist(artistName) VALUES (?);";

                    return conn.query(sql, [artist]);

                })).insertId;

                console.log(artistId);
            } else {
                artistId = artistId.id;
            }

            // connect them with the album
            await conn.then(async function (conn) {

                let sql = "INSERT INTO albumToArtist(albumId, artistId) VALUES (?, ?);";

                return conn.query(sql, [albumId, artistId]);
            });

        }

        return 200;

    } catch (err) {
        console.log(err);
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
        const user = await getSessionUser(req);

        if (!user) {

            res.setHeader("Content-Type", "text/plain");
            res.status(401).send("Unauthorized");
            return;
        }

        res.setHeader("Content-Type", "application/json");

        const items = await removeRemember(req.body.albumId, user.id);

        console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }

});








app.post("/api/removeRecommend", async (req, res) => {

    try {
        const user = await getSessionUser(req);

        if (!user) {

            res.setHeader("Content-Type", "text/plain");
            res.status(401).send("Unauthorized");
            return;
        }

        res.setHeader("Content-Type", "application/json");

        const items = await removeRecommend(req.body.albumId, user.id);

        console.log(items);

        res.send(items);

    } catch (err) {
        console.log(err);
    }

});









const loginAttempts = new Map();


app.post("/api/login", async (req, res) => {

    res.setHeader("Content-Type", "text/plain");

    const ip = req.ip || req.socket.remoteAddress;
    const now = Date.now();
    let attempt = loginAttempts.get(ip);

    if (!attempt || now > attempt.resetAt) {
        attempt = { count: 0, resetAt: now + 15 * 60 * 1000 };
        loginAttempts.set(ip, attempt);
    }

    if (attempt.count >= 10) {
        res.status(429).send("Too many attempts");
        return;
    }

    if (await checkPassword(req.body.userId, req.body.password)) {

        const users = await conn.then(function (conn) {
            return conn.query("SELECT id, userName FROM user WHERE id = ?;", [req.body.userId]);
        });

        const user = users[0];
        const token = crypto.randomBytes(32).toString("hex");
        const oldToken = getCookieValue(req, SESSION_COOKIE);

        if (oldToken) {
            await conn.then(function (conn) {
                return conn.query("DELETE FROM session WHERE id = ?;", [oldToken]);
            });
        }

        await conn.then(function (conn) {
            return conn.query("DELETE FROM session WHERE expiresAt < NOW();");
        });

        await conn.then(function (conn) {
            return conn.query("INSERT INTO session (id, userId, expiresAt) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY));", [token, user.id, SESSION_DAYS]);
        });

        loginAttempts.delete(ip);
        setSessionCookies(res, token, user);
        res.status(200).send("200");
    }


    else {
        attempt.count++;
        console.log("Access denied for " + req.body.userId);

        res.status(401).send("Wrong password");
    }

});


app.post("/api/logout", async (req, res) => {

    const token = getCookieValue(req, SESSION_COOKIE);

    if (token) {
        await conn.then(function (conn) {
            return conn.query("DELETE FROM session WHERE id = ?;", [token]);
        });
    }

    clearSessionCookies(res);
    res.status(200).send("200");
});



async function checkPassword(userId, password) {

    let select = await conn.then(function (conn) {
        return conn.query("SELECT password FROM user WHERE id = ?;", [String(userId ?? "")]);
    });

    if (select.length === 0) {
        return false;
    }

    return verifyPassword(password, select[0].password);
}


function scryptAsync(password, salt, keylen, options) {
    return new Promise(function (resolve, reject) {
        crypto.scrypt(password, salt, keylen, options, function (err, derivedKey) {
            if (err) reject(err);
            else resolve(derivedKey);
        });
    });
}


async function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const hash = await scryptAsync(String(password ?? ""), salt, SCRYPT_KEYLEN, {
        N: SCRYPT_N,
        r: SCRYPT_R,
        p: SCRYPT_P,
        maxmem: SCRYPT_MAXMEM
    });

    return "scrypt$" + SCRYPT_N + "$" + SCRYPT_R + "$" + SCRYPT_P + "$" + salt.toString("hex") + "$" + hash.toString("hex");
}


async function verifyPassword(password, stored) {
    if (typeof stored !== "string") return false;

    const parts = stored.split("$");
    if (parts.length !== 6 || parts[0] !== "scrypt") return false;

    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    const saltHex = parts[4];
    const hashHex = parts[5];

    if (!Number.isInteger(N) || N < 2 || (N & (N - 1)) !== 0 || N > 1048576) return false;
    if (!Number.isInteger(r) || r < 1 || r > 32) return false;
    if (!Number.isInteger(p) || p < 1 || p > 16) return false;
    if (!/^[0-9a-f]+$/.test(saltHex) || !/^[0-9a-f]+$/.test(hashHex)) return false;
    if (saltHex.length < 16 || hashHex.length < 32 || hashHex.length > 256) return false;

    const expected = Buffer.from(hashHex, "hex");

    try {
        const actual = await scryptAsync(String(password ?? ""), Buffer.from(saltHex, "hex"), expected.length, {
            N: N,
            r: r,
            p: p,
            maxmem: SCRYPT_MAXMEM
        });

        return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
    } catch (err) {
        return false;
    }
}


async function ensurePasswordHashes() {
    const rows = await conn.then(function (conn) {
        return conn.query("SELECT id, password FROM user WHERE password IS NOT NULL AND password <> '' AND password NOT LIKE 'scrypt$%';");
    });

    for (let row of rows) {
        const hash = await hashPassword(row.password);
        await conn.then(function (conn) {
            return conn.query("UPDATE user SET password = ? WHERE id = ? AND password = ?;", [hash, row.id, row.password]);
        });
    }

    if (rows.length > 0) {
        console.log("Hashed " + rows.length + " legacy password(s).");
    }
}


async function ensureSessionTable() {

    await conn.then(function (conn) {
        return conn.query(`
            CREATE TABLE IF NOT EXISTS session (
                id char(64) NOT NULL,
                userId int(11) NOT NULL,
                expiresAt datetime NOT NULL,
                PRIMARY KEY (id),
                KEY userId (userId),
                CONSTRAINT session_ibfk_1 FOREIGN KEY (userId) REFERENCES user (id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
        `);
    });
}


function getCookieValue(req, name) {

    const cookies = (req.headers.cookie || "").split(";");

    for (let cookie of cookies) {
        const index = cookie.indexOf("=");
        if (index === -1) continue;
        if (cookie.slice(0, index).trim() === name) {
            return decodeURIComponent(cookie.slice(index + 1).trim());
        }
    }

    return null;
}


async function getSessionUser(req) {

    const token = getCookieValue(req, SESSION_COOKIE);

    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
        return null;
    }

    const rows = await conn.then(function (conn) {
        return conn.query("SELECT user.id, user.userName FROM session JOIN user ON user.id = session.userId WHERE session.id = ? AND session.expiresAt > NOW();", [token]);
    });

    return rows.length > 0 ? rows[0] : null;
}


function setSessionCookies(res, token, user) {

    res.cookie(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: COOKIE_SECURE,
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/"
    });

    res.cookie("userId", String(user.id), {
        secure: COOKIE_SECURE,
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/"
    });

    res.cookie("userName", user.userName, {
        secure: COOKIE_SECURE,
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/"
    });
}


function clearSessionCookies(res) {

    res.clearCookie(SESSION_COOKIE, {
        httpOnly: true,
        secure: COOKIE_SECURE,
        sameSite: "lax",
        path: "/"
    });

    res.clearCookie("userId", {
        secure: COOKIE_SECURE,
        sameSite: "lax",
        path: "/"
    });

    res.clearCookie("userName", {
        secure: COOKIE_SECURE,
        sameSite: "lax",
        path: "/"
    });
}


function safePage(page) {
    let parsed = parseInt(page, 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}


function safeOrderDir(orderDir) {
    return String(orderDir).toUpperCase() === "DESC" ? "DESC" : "ASC";
}


function safeOrderBy(orderBy, allowed, fallback = "releaseDate") {
    if (typeof orderBy === "string" && /^RAND\(-?\d+(\.\d+)?\)$/.test(orderBy)) {
        return orderBy;
    }
    if (allowed.includes(orderBy)) {
        return orderBy;
    }
    return fallback;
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
            let sql = "UPDATE user SET normalization = ? / ? WHERE id = ?;";

            await conn.then(function (conn) {
                return conn.query(sql, [globalAverage, average.averageUserScore, average.userId]);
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






function getAlbumComments(albumId) {

    return conn.then(async function (conn) {
        return await conn.query("SELECT date, userId, userName AS name, text FROM comment JOIN user ON user.id = comment.userId WHERE albumId = ? ORDER BY date ASC;", [albumId])
    });

}



app.post("/api/commentAlbum", async (req, res) => {

    const user = await getSessionUser(req);

    if (!user) {

        res.setHeader("Content-Type", "text/plain");
        res.status(401).send("Unauthorized");
        return;
    }

    req.body.userId = user.id;

    // Create some JSON data
    let response = await commentAlbum(req.body);

    console.log(response);
    res.setHeader("Content-Type", "text/plain");
    res.send(response);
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

        page = safePage(page);
        orderBy = safeOrderBy(orderBy, ["averageRating", "fairAverageRating", "releaseDate", "albumName", "artists", "controversy", "addedDate"]);
        orderDir = safeOrderDir(orderDir);

        // Also get unrated albums

        let sql = `
            WITH currentRatings AS
            (SELECT score, dateOfRating, userId, normalization, albumId, rt1.id AS id
            FROM rating rt1 JOIN user ON user.id = userId WHERE
            rt1.dateOfRating = (SELECT MAX(dateOfRating) FROM rating rt2 WHERE rt2.albumId = rt1.albumId AND rt2.userId = rt1.userId))

            (SELECT album.id AS albumId, albumName,
            JSON_ARRAYAGG(DISTINCT CAST(artist.artistName AS BINARY) ORDER BY albumToArtist.id) AS artists,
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
            JSON_ARRAYAGG(DISTINCT CAST(artist.artistName AS BINARY) ORDER BY albumToArtist.id) AS artists,
            JSON_ARRAYAGG(DISTINCT artist.id ORDER BY albumToArtist.id) AS artistIds,
            coverLink, releaseDate, genres, addedDate

            FROM album
            JOIN albumToArtist ON album.id = albumToArtist.albumId
            JOIN artist ON artist.id = artistId

            WHERE album.id = ?
            ;
            `

        console.log(sql);

        // get average score

        return await conn.then(function (conn) {
            return conn.query(sql, [albumId])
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
            WHERE album.id = ?
            ;
            `

        console.log(sql);

        // get average score

        return await conn.then(function (conn) {
            return conn.query(sql, [albumId])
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
                WHERE r.albumId = ?
                ORDER BY r.dateOfRating DESC;
        `;

        console.log(sql);

        return await conn.then(function (conn) {
            return conn.query(sql, [albumId])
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
            "WHERE album.id = ? " +
            "AND dateOfRating NOT IN (SELECT MAX(dateOfRating) FROM rating WHERE albumId = ? AND userid" +
            " = user.id) " +
            "ORDER BY dateOfRating DESC;"

        console.log(sql);

        return await conn.then(function (conn) {
            return conn.query(sql, [albumId, albumId])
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
            "WHERE albumId = ?;"

        return await conn.then(function (conn) {
            return conn.query(sql, [albumId])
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
            "WHERE albumId = ?;"

        return await conn.then(function (conn) {
            return conn.query(sql, [albumId])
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
            "VALUES (?, ?, ?, ?, ?, NULL, NOW());";

        var albumId = (await conn.then(async function (conn) {
            return await conn.query(sql, [json.albumName, json.releaseDate, json.genres, json.coverLink, json.userId]);
        })).insertId;


        // Rating

        if (json.rating) {
            let sql = "INSERT INTO rating (userId, albumId, score, dateOfRating) " +
                "VALUES (?, ?, ?, NOW());";

            await conn.then(function (conn) {
                return conn.query(sql, [json.userId, albumId, json.rating]);
            });
        }

        // Remember

        if (json.remember) {
            let sql = "INSERT INTO remember (userId, albumId) " +
                "VALUES (?, ?);";

            await conn.then(function (conn) {
                return conn.query(sql, [json.userId, albumId]);
            });
        }


        // Artists

        for (let i = 0; i < Object.keys(json.artists).length; i++) {
            let sql = "SELECT artistName, id FROM artist WHERE artistName = ?;";

            let select = await conn.then(function (conn) {
                return conn.query(sql, [json.artists[i]])
            });

            if (select.length == 0) {
                let sql = "INSERT INTO artist (artistName) VALUES (?);";

                var artistId = (await conn.then(async function (conn) {
                    return await conn.query(sql, [json.artists[i]]);
                })).insertId;

            } else {
                var artistId = select[0].id;
            }

            sql = "INSERT INTO albumToArtist (artistId, albumId) VALUES (?, ?);";

            await conn.then(function (conn) {
                return conn.query(sql, [artistId, albumId])
            });

        }
        return "200";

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

                await conn.query("DELETE FROM recommend WHERE albumId = ? AND recommendeeId = ?;", [json.albumId, json.userId]);

                return conn.query("INSERT INTO rating (userId, albumId, score, dateOfRating) VALUES (?, ?, ?, NOW());", [json.userId, json.albumId, json.rating]);

            }
        });


        return "200";

    } catch (err) {

        console.log(err);
        return "401";

    }
}




async function rememberAlbum(json) {

    try {

        console.log(json);

        await conn.then(async function (conn) {

            let sql = "INSERT INTO remember (userId, albumId) VALUES (?, ?);";

            return conn.query(sql, [json.userId, json.albumId]);

        });


        return "200";

    } catch (err) {

        console.log(err);
        return "401";

    }
}




function normalizeSearch(text) {
    return (text || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/['’]/g, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

function editDistance(a, b) {
    const d = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) d[i][0] = i;
    for (let j = 0; j <= b.length; j++) d[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
            }
        }
    }
    return d[a.length][b.length];
}

function fuzzySearchAlbums(albums, query) {
    const qTokens = normalizeSearch(query).split(" ").filter(Boolean);
    if (qTokens.length === 0) return [];
    const qFull = qTokens.join(" ");

    return albums
        .map(album => {
            const artists = Array.isArray(album.artists) ? album.artists : [album.artists];
            const albumNorm = normalizeSearch(album.albumName);
            const artistsNorm = normalizeSearch(artists.join(" "));
            const tokens = (albumNorm + " " + artistsNorm).split(" ").filter(Boolean);
            let total = 0;

            for (const qt of qTokens) {
                let best = 0;
                for (const t of tokens) {
                    if (t === qt) {
                        best = 1;
                    } else if (qt.length >= 3 && t.startsWith(qt)) {
                        best = Math.max(best, 0.9);
                    } else if (qt.length >= 4 && t.includes(qt)) {
                        best = Math.max(best, 0.75);
                    } else if (qt.length >= 5) {
                        const maxDist = qt.length >= 9 ? 2 : 1;
                        const dist = editDistance(qt, t);
                        if (dist <= maxDist) {
                            best = Math.max(best, 1 - dist / Math.max(qt.length, t.length));
                        }
                    }
                    if (best === 1) break;
                }
                if (best === 0) return null;
                total += best;
            }

            let score = total / qTokens.length;
            if (albumNorm === qFull || artistsNorm === qFull) score += 0.3;
            else if (albumNorm.includes(qFull) || artistsNorm.includes(qFull)) score += 0.2;
            return { album, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .map(item => item.album);
}

async function searchAlbums(query, page, numOfAlbums) {

    try {

        page = Math.max(0, parseInt(page, 10) || 0);
        numOfAlbums = Math.min(Math.max(parseInt(numOfAlbums, 10) || 10, 1), 50);

        let allItems = await conn.then(async function (conn) {

            let sql =
                "SELECT album.id AS albumId, albumName, coverLink, " +
                "JSON_ARRAYAGG(CAST(artistName AS BINARY) ORDER BY albumToArtist.id) AS artists " +
                "FROM album " +
                "JOIN albumToArtist ON albumId = album.id " +
                "JOIN artist ON artistId = artist.id " +
                "GROUP BY album.id;";

            console.log(sql);

            return conn.query(sql);
        });

        let rankedItems = fuzzySearchAlbums(allItems, query);

        let selection = rankedItems.slice(numOfAlbums * page, numOfAlbums * (Number(page) + 1));

        console.log(selection);

        selection.forEach((album) => {
            album.internal_src = true;
        })

        if (selection.length < numOfAlbums) {
            // fetch rest from spotify, mark them as from spotify

            let offset = 0;
            let limit = numOfAlbums - selection.length;

            if (page * numOfAlbums > rankedItems.length) {
                offset = page * numOfAlbums - rankedItems.length;
            }

            for (let i = 0; i < 5; i++) {
                try {
                    await fetch("https://api.spotify.com/v1/search?q=" + encodeURIComponent(query) +
                        "&type=album&offset=" + Number(offset) + "&limit=" + Number(limit),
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
                            console.log("Token has been refreshed.");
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
            WHERE user.id = ?
            GROUP BY user.id
            ;
        `

        console.log(sql);

        return await conn.then(async function (conn) {
            return await conn.query(sql, [userId])
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}


async function getUserRatings(userId, page, results, orderBy, orderDir) {

    try {

        page = safePage(page);
        orderBy = safeOrderBy(orderBy, ["averageRating", "fairAverageRating", "releaseDate", "albumName", "artists", "controversy", "userRating", "dateOfRating"]);
        orderDir = safeOrderDir(orderDir);

        let sql =
            "(SELECT sq.albumId, sq.albumName, rating.score AS userRating, " +
            "sq.artists, sq.artistIds, sq.coverLink, sq.releaseDate, sq.genres, rating.dateOfRating, sq.controversy, " +
            "sq.fairAverageRating, sq.averageRating " +

            "FROM (" + (
                "SELECT album.id AS albumId, albumName, coverLink, releaseDate, genres, " +
                "JSON_ARRAYAGG(DISTINCT CAST(artist.artistName AS BINARY) ORDER BY albumToArtist.id) AS artists, " +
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

            "WHERE rating.userId = ? " +
            "AND rating.dateOfRating = (SELECT MAX(dateOfRating) FROM rating WHERE albumId = sq.albumId AND userId = ?) " +
            "HAVING " + orderBy + " IS NOT NULL " +
            "ORDER BY sq.releaseDate ASC) " +
            "ORDER BY " + orderBy + " " + orderDir + " LIMIT " + ((page - 1) * results) + ", " + results +
            ";"

        console.log(sql);

        return await conn.then(async function (conn) {
            return await conn.query(sql, [userId, userId])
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

            let sql = "SELECT * FROM recommend WHERE recommenderId = ? AND recommendeeId = ? AND albumId = ?;";

            if ((await conn.query(sql, [json.recommenderId, json.recommendeeId, json.albumId])).length > 0) {

                let sql = "DELETE FROM recommend WHERE recommenderId = ? AND recommendeeId = ? AND albumId = ?;";

                return conn.query(sql, [json.recommenderId, json.recommendeeId, json.albumId]);

            }
            else {

                let sql = "INSERT INTO recommend (recommenderId, recommendeeId, albumId) " +
                    "VALUES (?, ?, ?);";

                return conn.query(sql, [json.recommenderId, json.recommendeeId, json.albumId]);
            }

        });


        return "200";

    } catch (err) {

        console.log(err);
        return "401";

    }
}





async function getLatestRatingsAndComments(page, results) {

    try {

        page = safePage(page);

        let sql = `
            WITH subquery AS (SELECT JSON_ARRAYAGG(DISTINCT CAST(artist.artistName AS BINARY) ORDER BY albumToArtist.id) AS artists,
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

            let sql = "DELETE FROM remember WHERE userId = ? AND albumId = ?;";

            return conn.query(sql, [userId, albumId]);

        });


        return "200";

    } catch (err) {

        console.log(err);
        return "401";

    }

}















async function removeRecommend(albumId, userId) {

    try {

        await conn.then(async function (conn) {

            let sql = "DELETE FROM recommend WHERE recommendeeId = ? AND albumId = ?;";

            return conn.query(sql, [userId, albumId]);

        });


        return "200";

    } catch (err) {

        console.log(err);
        return "401";

    }

}








function getUsers() {

    return conn.then(function (conn) {
        return conn.query("SELECT id, userName FROM user;");
    });
}




function getArtists(page, results, orderBy, orderDir) {

    page = safePage(page);
    orderBy = safeOrderBy(orderBy, ["averageRating", "calcScore", "artistName"], "artistName");
    orderDir = safeOrderDir(orderDir);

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
        WHERE artist.id = ?
        GROUP BY artist.id;
    `;

    console.log(sql);


    return conn.then(function (conn) {
        return conn.query(sql, [id]);
    });
}






function getArtistAlbums(artistId, page, results, orderBy, orderDir) {

    page = safePage(page);
    orderBy = safeOrderBy(orderBy, ["averageRating", "fairAverageRating", "releaseDate", "albumName", "artists", "controversy"]);
    orderDir = safeOrderDir(orderDir);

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
            JSON_ARRAYAGG(DISTINCT CAST(artist.artistName AS BINARY) ORDER BY albumToArtist.id) AS artists,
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

        WHERE sq.artistIds REGEXP CONCAT('[[:<:]]', ?, '[[:>:]]')
        HAVING ${orderBy} IS NOT NULL
        ORDER BY sq.releaseDate ASC)
        ORDER BY ${orderBy} ${orderDir} LIMIT ${((page - 1) * results)}, ${results}
        ;`;

    console.log(sql);


    return conn.then(function (conn) {
        return conn.query(sql, [artistId]);
    });
}




async function getUserRemembers(userId, page, results, orderBy, orderDir) {

    try {

        page = safePage(page);
        orderBy = safeOrderBy(orderBy, ["averageRating", "fairAverageRating", "releaseDate", "albumName", "artists", "controversy"]);
        orderDir = safeOrderDir(orderDir);

        let sql =
            "(SELECT sq.albumId, sq.albumName, " +
            "sq.artists, sq.artistIds, sq.coverLink, sq.releaseDate, sq.genres, sq.controversy, " +
            "sq.fairAverageRating, sq.averageRating " +

            "FROM (" + (
                "SELECT album.id AS albumId, albumName, coverLink, releaseDate, genres, " +
                "JSON_ARRAYAGG(DISTINCT CAST(artist.artistName AS BINARY) ORDER BY albumToArtist.id) AS artists, " +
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

            "WHERE remember.userId = ? " +
            "GROUP BY sq.albumId " +
            "HAVING " + orderBy + " IS NOT NULL " +
            "ORDER BY sq.releaseDate ASC) " +
            "ORDER BY " + orderBy + " " + orderDir + " LIMIT " + ((page - 1) * results) + ", " + results + " " +
            ";"

        console.log(sql);

        return await conn.then(async function (conn) {
            return await conn.query(sql, [userId])
        });

    } catch (err) {
        console.log(err);
        return null;
    }

}











async function getUserRecommends(userId, page, results, orderBy, orderDir) {

    try {

        page = safePage(page);
        orderBy = safeOrderBy(orderBy, ["averageRating", "fairAverageRating", "releaseDate", "albumName", "artists", "controversy"]);
        orderDir = safeOrderDir(orderDir);

        let sql =
            "(SELECT sq.albumId, sq.albumName, " +
            "sq.artists, sq.artistIds, sq.coverLink, sq.releaseDate, sq.genres, sq.controversy, " +
            "sq.fairAverageRating, sq.averageRating " +

            "FROM (" + (
                "SELECT album.id AS albumId, albumName, coverLink, releaseDate, genres, " +
                "JSON_ARRAYAGG(DISTINCT CAST(artist.artistName AS BINARY) ORDER BY albumToArtist.id) AS artists, " +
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

            "WHERE recommend.recommendeeId = ? " +
            "GROUP BY sq.albumId " +
            "HAVING " + orderBy + " IS NOT NULL " +
            "ORDER BY sq.releaseDate ASC) " +
            "ORDER BY " + orderBy + " " + orderDir + " LIMIT " + ((page - 1) * results) + ", " + results + " " +
            ";"

        console.log(sql);

        return await conn.then(async function (conn) {
            return await conn.query(sql, [userId])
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

                let sql = "INSERT INTO comment (userId, albumId, text, date) " +
                    "VALUES (?, ?, ?, NOW());";

                return conn.query(sql, [json.userId, json.albumId, json.text]);

            }
        });


        return "200";

    } catch (err) {

        console.log(err);
        return "401";

    }
}