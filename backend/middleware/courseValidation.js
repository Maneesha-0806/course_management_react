const validateCourse = (req, res, next) => {
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {};
    const limits = {
        title: 200,
        instructor: 200,
        category: 100,
        description: 5000
    };

    for (const [field, maxLength] of Object.entries(limits)) {
        const value = body[field];
        if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
            return res.status(400).json({
                success: false,
                message: `${field} must be a non-empty string of at most ${maxLength} characters`
            });
        }
    }

    if (body.status !== undefined && !["Active", "Draft"].includes(body.status)) {
        return res.status(400).json({
            success: false,
            message: "status must be either Active or Draft"
        });
    }

    next();
};
module.exports = validateCourse;