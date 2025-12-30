
import Stream from "../models/stream.js";
import Standard from "../models/standard.js";
// ---------------------- CREATE STREAM ----------------------
export const createStream = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name)
      return res.status(400).json({ message: "Stream name is required" });

    // prevent duplicates
    const exist = await Stream.findOne({ name: name.trim() });
    if (exist)
      return res.status(409).json({
     message: "Stream already exists" ,
    success:false});

    const stream = await Stream.create({ name: name.trim() });

    return res.status(201).json({
      message: "Stream created successfully",
      data: stream,
      success:true
    });
  } catch (error) {
    console.error("Error creating stream:", error);
    return res.status(500).json({ 
        message: "Server error" ,
        success:false
    });
  }
};


// ---------------------- GET STREAM BY ID ----------------------
export const getStreamsById = async (req, res) => {
  try {
    const { id } = req.params;
    const stream = await Stream.findById(id)

    if(!stream){
        return res.status(404).json({
     message: "Stream not found" ,
     success:false
    }); 
    }

    return res.status(200).json({
      message: "Stream fetched successfully",
      data: stream,
      success:true
    });
  } catch (error) {
    console.error("Error fetching stream:", error);
    return res.status(500).json({ 
        message: "Server error" ,
        success:false
    });
  }
};

// ---------------------- GET ALL STREAMS ----------------------
export const getStreams = async (req, res) => {
  try {
    const streams = await Stream.find().sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Streams fetched successfully",
      data: streams,
      success:true
    });
  } catch (error) {
    console.error("Error fetching streams:", error);
    return res.status(500).json({ 
        message: "Server error" ,
        success:false
    });
  }
};

// ---------------------- UPDATE STREAM ----------------------
export const updateStream = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    console.log(`id : ${id}`)

    if (!name)
      return res.status(400).json({ 
    message: "Stream name is required" ,
    success:false
});

    const valid= await Stream.findById(id)
    console.log(`valid : ${valid}`)

    if(!valid){
 return res.status(404).json({
     message: "Stream not found" ,
     success:false
    });
 
    
    }

    const updated = await Stream.findByIdAndUpdate(
      id,
      { name: name.trim() },
      { new: true }
    );

 

    return res.status(200).json({
      message: "Stream updated successfully",
      data: updated,
      success:true
    });
  } catch (error) {
    console.error("Error updating stream:", error);
    return res.status(500).json({ 
        message: "Server error",
        success:false
     });
  }
};

// ---------------------- DELETE STREAM ----------------------
export const deleteStream = async (req, res) => {
  try {
    const { id } = req.params;

    const stream = await Stream.findById(id);
    if (!stream) {
      return res.status(404).json({
        success: false,
        message: "Stream not found",
      });
    }

    const standardCount = await Standard.countDocuments({ stream_id: id });

    if (standardCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete stream because standards are linked",
        linkedStandards: standardCount,
      });
    }

    await Stream.findByIdAndDelete(id);

    return res.json({
      success: true,
      message: "Stream deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
