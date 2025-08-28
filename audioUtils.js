const { rejects } = require('assert');

const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const ffmpeg = require('fluent-ffmpeg');
ffmpeg.setFfmpegPath(ffmpegPath);

const fs = require('fs');

const SAMPLE_RATE = 16000; //might need to be 8000 

//creates .wav file of the mp4 video for the vosk model to read
async function extractAudio(videoPath, audioOutputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath).noVideo().audioFrequency(SAMPLE_RATE).audioChannels(1)
      .audioCodec('pcm_s16le').format('wav').output(audioOutputPath).on('end', () => 
      {
        console.log('Audio extraction finished');
        resolve();
      })
      .on('error', (err) => reject(err)).run();
  });
}

module.exports = { extractAudio };