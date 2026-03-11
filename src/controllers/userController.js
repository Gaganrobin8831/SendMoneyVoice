import User from "../models/User.js";

export async function register(req, res) {
  try {
    const { name, email, password, phone } = req.body;
    console.log(req.body);

    // check if user exists
    const check = await User.findOne({ email });

    if (check) {
      return res.status(400).json({ message: "User already exists" });
    }

    // create new user
    const userOption = new User({
      name,
      email,
      password,
      phone,
      voiceEnabled: true,
      role: email === "admin@gmail.com" ? "admin" : "User"
    });

    await userOption.save();

    return res.status(201).json(userOption);

  } catch (error) {
    console.error(error);
    return res.status(500).json(error.message);
  }
}



export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(req.body);
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.password !== password) {
      return res.status(400).json({ message: "Wrong password" });
    }

    res.json({
      message: "Login successful",
      data: user
    });

  } catch (err) {
    res.status(500).json(err);
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json("NOT FOUND");
    }
    return res.status(200).json(user);
  }
  catch (error) {
    console.log(error);
    return res.status(500).json("INTERNAL SERVER ERROR");
  }
};



export const updateUserById = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate({_id:req.params.id}, req.body, {returnDocument: "after" });
    if (!user) {
      return res.status(404).json("NOT FOUND");
    }
    console.log(user);
    return res.status(200).json(user);
    
  }
  catch (error) {
    console.log(error);
    return res.status(500).json("INTERNAL SERVER ERROR");
  }
};


export const getAllUser = async (req, res) => {
  try {
    const data = await User.find();
    if (data.length == 0) {
      return res.status(404).json("NOT FOUNT");
    }
    return res.status(200).json(data);
  }
  catch (error) {
    console.log(error);
    return res.status(500).json("INTERNAL SERVER ERROR");
  }
};

// export const getUserByEmail = async (req, res) => {
//   try {
//     const user = await User.findOne({ email: req.query.email });

//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     return res.status(200).json(user);
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({ message: "Internal Server Error" });
//   }
// };

export async function delUser(req, res) {
  const { id } = req.params;
  try {
    const data = await User.findByIdAndDelete(id);
    if (!data) {
      return res.status(404).send("NOT FOUND");
    }
    return res.status(200).json({ Message: "Delete Successfully", data: data });
  }
  catch (error) {
    console.log(error);
    return res.status(500).send("INTERNAL SERVER ERROR");
  }
}