const Banner = require("../models/Banner");
const fs = require("fs");
const path = require("path");


// Get all banners
const getBanner = async (req, res) => {
    try {
        const banners = await Banner.find().sort({ createdAt: -1 });
        console.log(`Fetching banners - Total found: ${banners.length}`);
        console.log('Banner IDs:', banners.map(b => ({ id: b._id, title: b.title })));
        res.json(banners);
    } catch (error) {
        console.error("Error fetching banners:", error);
        res.status(500).json({ message: "Failed to fetch banners", error: error.message });
    }
};

// 📌 Add a new banner (POST)
const postBanner = async (req, res) => {
    try {
        const { title, description, textColor } = req.body;
        if (!req.file) {
            return res.status(400).json({ message: "Image is required" });
        }

        // Check existing banners count
        const existingBannersCount = await Banner.countDocuments();
        console.log(`Current banners in DB: ${existingBannersCount}`);

        const newBanner = new Banner({
            title,
            description,
            image: req.file.filename,
            isActive: true,
            textColor: textColor || '#000000'
        });

        await newBanner.save();
        console.log(`Banner added successfully. New ID: ${newBanner._id}`);
        
        // Verify total count after save
        const newCount = await Banner.countDocuments();
        console.log(`Total banners after save: ${newCount}`);
        
        res.json({ message: "Banner added successfully!", newBanner });
    } catch (error) {
        console.error("Error adding banner:", error);
        res.status(500).json({ message: "Failed to add banner", error: error.message });
    }
};

// 📌 Update a specific banner (PUT)
const updateBanner = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, isActive, textColor } = req.body;
        let banner = await Banner.findById(id);

        if (!banner) {
            return res.status(404).json({ message: "Banner not found" });
        }

        // Delete old image if a new one is uploaded
        if (req.file && banner.image) {
            const oldImagePath = path.join(__dirname, "..", "uploads", banner.image);
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath);
            }
            banner.image = req.file.filename;
        }

        banner.title = title || banner.title;
        banner.description = description || banner.description;
        if (isActive !== undefined) banner.isActive = isActive;
        if (textColor) banner.textColor = textColor;

        await banner.save();

        res.json({ message: "Banner updated successfully!", banner });
    } catch (error) {
        res.status(500).json({ message: "Failed to update banner", error });
    }
};

// 📌 Delete a banner (DELETE)
const deleteBanner = async (req, res) => {
    try {
        const { id } = req.params;
        const banner = await Banner.findById(id);

        if (!banner) {
            return res.status(404).json({ message: "Banner not found" });
        }

        // Delete banner image from server
        const imagePath = path.join(__dirname, "..", "uploads", banner.image);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        await Banner.findByIdAndDelete(id);
        res.json({ message: "Banner deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete banner", error });
    }
};

module.exports = { getBanner, postBanner, updateBanner, deleteBanner };
