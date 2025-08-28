const express = require("express");
const router = express.Router();

const fileUpload = require("express-fileupload");
const JWT = require("../jwt.js");


const mariadb = require("mariadb");
const path = require("path");
const fs = require("fs");

router.use(express.json());
router.use(fileUpload());

// MariaDB pool
const pool = require("../db.js");
const { users } = require("./auth.js");
const { transcribe_video } = require("../transcribe.js");


// user can upload a video and returns the file name and its video id 
router.post("/upload", JWT.authenticateToken, async (req, res) => {
    try {
        console.log("attempt to upload");
        const uploadFile = req.files.video;
        console.log("Uploaded file object:", uploadFile);

        //makes filenames unique with an added timestamp from ai
        uploadFile.name = uploadFile.name.replace(/\s+/g, "_");
        const fileExt = path.extname(uploadFile.name);
        const baseName = path.basename(uploadFile.name, fileExt);
        const uniqueSuffix = Date.now();
        console.log("date now " + uniqueSuffix);
        const uniqueFileName = `${baseName}_${uniqueSuffix}${fileExt}`;
        uploadFile.name = uniqueFileName;
        console.log("uniquefilename: " + uniqueFileName);
        const uploadPath = path.join(__dirname, "..", "uploads", uniqueFileName);
        
        await uploadFile.mv(uploadPath, err =>
            {
            if (err) 
                res.status(500).send(err);
        })
        //transcribe file
        var transcribedVideoPath = await transcribe_video(uploadFile.name, uploadPath)
        var transcribedVideoName = "transcribed" + uploadFile.name;
        const user = users[req.user.username]

        const conn = await pool.getConnection();
        const result = await conn.query(
            `INSERT INTO transcriptions 
             (filename, original_path, user_id) 
             VALUES (?, ?, ?)`,
            [transcribedVideoName, transcribedVideoPath, user.user_id]
        );
        const video_id = Number(result.insertId);
        console.log("result id: " + video_id)
        res.json({ message: "Video uploaded successfully", filename: transcribedVideoName, video_id: video_id });
        conn.release();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});


//allows user to download a video based on its id
router.get("/download/video/:id", JWT.authenticateToken, async (req, res) => {
    try {
        const user = users[req.user.username]
        console.log("user id for request is:" + user.user_id);
        console.log("video id for request is:" + req.params.id);

        const conn = await pool.getConnection();
        const rows = await conn.query(
            "SELECT * FROM transcriptions WHERE id = ? AND user_id = ?",
            [req.params.id, user.user_id]
        );
        conn.release();
        console.log("these are the matching rows: " + rows)
        if (rows.length === 0)
        {
            return res.status(403).json({ error: "Not authorized or file not found" });
        }
        const filePath = rows[0].original_path;
        if (!fs.existsSync(filePath))
        {
            return res.status(404).json({ error: "File not found" });
        }
        res.download(filePath);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//allows user to download the audio for a video based on a video id
router.get("/download/audio/:id", JWT.authenticateToken, async (req, res) => {
    try {
        const user = users[req.user.username]
        console.log("user id for request is:" + user.user_id);
        console.log("audio id for request is:" + req.params.id);

        const conn = await pool.getConnection();
        const rows = await conn.query(
            "SELECT * FROM transcriptions WHERE id = ? AND user_id = ?",
            [req.params.id, user.user_id]
        );
        conn.release();
        console.log("these are the matching rows: " + rows)
        if (rows.length === 0)
        {
            return res.status(403).json({ error: "Not authorized or file not found" });
        }
        const filePath = rows[0].original_path;
        const audioFilePath = path.join(__dirname,".." ,"audios", path.parse(filePath).name + ".mp4");
        console.log("audiofilepath:s " +audioFilePath )

        if (!fs.existsSync(audioFilePath))
        {
            return res.status(404).json({ error: "File not found" });
        }
        res.download(audioFilePath);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//download the subtitles for a video based on its video id
router.get("/download/subtitles/:id" , JWT.authenticateToken, async (req, res) => {
    try {
        const user = users[req.user.username]
        console.log("user id for request is:" + user.user_id);
        console.log("video id for request is:" + req.params.id);

        const conn = await pool.getConnection();
        const rows = await conn.query(
            "SELECT * FROM transcriptions WHERE id = ? AND user_id = ?",
            [req.params.id, user.user_id]
        );

        conn.release();

        console.log("these are the matching rows: " + rows)
        if (rows.length === 0)
        {
            return res.status(403).json({ error: "Not authorized or file not found" });
        }

        const fileName = rows[0].filename;
        console.log("file name is: " + fileName)

        const subtitleFilePath = path.join(__dirname,".." ,"subtitles", path.parse(fileName).name + ".srt");
        console.log("subtitle filepath: " + subtitleFilePath)

        if (!fs.existsSync(subtitleFilePath))
        {
            return res.status(404).json({ error: "File not found" });
        }
        res.download(subtitleFilePath);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }        
});

//returns a list of the user's videos' information  
router.get("/myvideos/:searchparam", JWT.authenticateToken, async (req, res) => {
    try {
        const user = users[req.user.username];
        console.log("user id for request is:" + user.user_id);

        const searchparam = req.params.searchparam;
        let page = parseInt(req.query.page) || 1;
        let limit = parseInt(req.query.limit) || 10;
        if (page < 1) page = 1;
        if (limit < 1) limit = 10;

        const offset = (page - 1) * limit;

        const conn = await pool.getConnection();

        let countResult, rows, totalVideos;

        if (searchparam && searchparam !== "all") {
            //searches by filename using sql % with like statement for partial matches too
            countResult = await conn.query(
                "SELECT COUNT(*) AS total FROM transcriptions WHERE user_id = ? AND filename LIKE ?",
                [user.user_id, `%${searchparam}%`]
            );
            totalVideos = Number(countResult[0].total);

            rows = await conn.query(
                "SELECT * FROM transcriptions WHERE user_id = ? AND filename LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?",
                [user.user_id, `%${searchparam}%`, limit, offset]
            );
        } else {
            //no searchparameter inputted, return all
            countResult = await conn.query(
                "SELECT COUNT(*) AS total FROM transcriptions WHERE user_id = ?",
                [user.user_id]
            );
            totalVideos = Number(countResult[0].total);

            rows = await conn.query(
                "SELECT * FROM transcriptions WHERE user_id = ? ORDER BY id DESC LIMIT ? OFFSET ?",
                [user.user_id, limit, offset]
            );
        }

        conn.release();

        if (rows.length === 0) {
            return res.status(404).json({
                error: "No videos found for this page",
                current_page: page,
                total_pages: Math.ceil(totalVideos / limit),
                total_videos: totalVideos
            });
        }

        res.json({
            current_page: page,
            total_pages: Math.ceil(totalVideos / limit),
            total_videos: totalVideos,
            limit: limit,
            your_videos: rows
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


module.exports = router;

