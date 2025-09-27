require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

const DislikeSchema = new mongoose.Schema({
  username: String,
  videoId: String,
  count: { type: Number, default: 0 }
});
DislikeSchema.index({ username: 1, videoId: 1 }, { unique: true });
const Dislike = mongoose.model('Dislike', DislikeSchema);

// 接收插件 POST 点击数据
app.post('/api/dislike', async (req, res) => {
  const { username, videoId } = req.body;
  try {
    const doc = await Dislike.findOneAndUpdate(
      { username, videoId },
      { $inc: { count: 1 } },
      { upsert: true, new: true }
    );
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 返回所有统计数据
app.get('/api/dislike_stats', async (req, res) => {
  const all = await Dislike.find({});
  const result = {};
  all.forEach(doc => {
    if (!result[doc.videoId]) result[doc.videoId] = {};
    result[doc.videoId][doc.username] = doc.count;
  });
  res.json(result);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

