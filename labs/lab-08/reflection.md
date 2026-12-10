# Lab 8 reflection

## What was your baseline score, and what was it after your prompt change? Would you have known the change helped (or hurt) without the eval?

The runs showed things like a row passing (i.e. 12). Unfortunately for the Gemini API key, however, limits stopped me from running more tests. Without the eval, I would not have known if my system worked properly and numbers returned accurately.

## What did the prompt injection do? What protects your system: the prompt, or the code around it?

The prompt interjection causes the API to change what it is working on and I trusted the Zod to stop it more than the confirm button because users could forget to press it. If someone inputed a variable like 0 calories, it would hurt my usage limits. This would also harm my project if it returned inaccurate numbers in a user's log.

## When the model is wrong, what does your user see, and how do they recover?

The model can be wrong if it chooses the wrong numbers based on a vague meal or the user pressing the wrong food. The user can fix this by manually editing their macro information and they can recover by saving this as actual macro data or going back to change past meals.

