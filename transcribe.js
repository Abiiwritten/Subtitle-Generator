var vosk = require('vosk')

const fs = require("fs");
const { spawn } = require("child_process");

const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const ffmpeg = require('fluent-ffmpeg');
ffmpeg.setFfmpegPath(ffmpegPath);

const audioUtils = require("./audioUtils.js")
const path = require("path");

//basic vosk model logic from official vosk github api examples https://github.com/alphacep/vosk-api/tree/master/nodejs/demo

MODEL_PATH = "model"
SAMPLE_RATE = 16000
BUFFER_SIZE = 4000

if (!fs.existsSync(MODEL_PATH)) {
    console.log("Please download the model from https://alphacephei.com/vosk/models and unpack as " + MODEL_PATH + " in the current folder.")
    process.exit()
}

vosk.setLogLevel(0);
const model = new vosk.Model(MODEL_PATH);


//format time function from ai
function formatTime(seconds) {
  const date = new Date(null);
  date.setSeconds(seconds);
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  const ms = String(Math.floor((seconds - Math.floor(seconds)) * 1000)).padStart(3, '0');
  return `${hh}:${mm}:${ss},${ms}`;
}

async function transcribe_video(inputVideoName, inputVideoPath){
    return new Promise(async (resolve, reject) => {
        console.log("transcribing begins");
        
        var rec = new vosk.Recognizer({model: model, sampleRate: SAMPLE_RATE});
        rec.setWords(true);

        let srt = '';
        let counter = 1;
        var blocks = [];

        var audioOutputPath = path.join(__dirname, "audios", "transcribed"+inputVideoName);
        await audioUtils.extractAudio(inputVideoPath, audioOutputPath);
        //basic vosk logic from official vosk api example on github
        if (process.argv.length > 2)
            audioOutputPath = process.argv[2]
        try {
            console.log("begun reading srt file")
            const ffmpeg_run = spawn('ffmpeg', ['-loglevel', 'quiet', '-i', audioOutputPath,
                                    '-ar', String(SAMPLE_RATE) , '-ac', '1',
                                    '-f', 's16le', '-bufsize', String(BUFFER_SIZE) , '-']);
            
            //ffmpeg_run is asynchronous when data comes, this is large cpu usage
            //adds each block of text found by vosk to a list
            ffmpeg_run.stdout.on('data', (stdout) => {
                
                if (rec.acceptWaveform(stdout))
                    console.log(rec.result());
                else
                    //console.log(rec.partialResult());
                
                block = rec.finalResult()
                console.log(block.result);
                blocks.push(block);
            
                
            });

            ffmpeg_run.on('close', () => {
                //converts list of block texts from vosk into srt format
                blocks.forEach(block => 
                {
                    const words = block.result;
                    console.log(words);
                    
                    if (!words || words.length === 0) return;

                    const startTime = words[0].start;
                    const endTime = words[words.length - 1].end;

                    srt += `${counter}\n${formatTime(startTime)} --> ${formatTime(endTime)}\n${block.text}\n\n`;
                    counter++
                });

                //ensures filename suffix is srt and has the new transcribed name on it
                const subtitleFilePath = path.join(__dirname, "subtitles", "transcribed" + path.parse(inputVideoName).name + ".srt");
                console.log(subtitleFilePath);

                //writes the subtitle output
                fs.writeFileSync(subtitleFilePath, srt);
                console.log('SRT file created!');
            
                var transcribedVideoPath = path.join(__dirname, "videos", "transcribed" + path.parse(inputVideoName).name + ".mp4");
                //burns the subtitle onto the video large cpu usag
                ffmpeg().input(inputVideoPath).outputOptions([`-vf subtitles=${subtitleFilePath}`])
                .save(transcribedVideoPath).on('end', () => 
                {
                    console.log('Video with subtitles created successfully!');
                    resolve(transcribedVideoPath);

                }).on('error', (err) => 
                {
                    console.error('Error:', err);
                });
                //logs error from earlier section
                ffmpeg_run.on('error', (err) => 
                {
                    console.error('ffmpeg spawn error:', err);
                    reject(err);
                });
                //cleans up the vosk reconizer instance
                rec.free();
            });
            
        } catch (err) {
            console.log(err)
        }

        
        });
};

module.exports = { transcribe_video };