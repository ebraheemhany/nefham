/** Grades 4 to 6. Written by hand, right option first. The content team should review them before launch. */
import type { Bank, Source } from "./types";

const q = (prompt: string, options: [string, ...string[]], why: string): Source => ({ prompt, options, why, ltr: true });

export const englishPrimary: Bank = {
  "1-1": [
    q("Mona ___ to school by bus every day.", ["goes", "go", "going", "is go"], "With he, she and it, add -s or -es in the Present Simple."),
    q("They ___ like spicy food.", ["don't", "doesn't", "isn't", "not"], "Use don't with I, you, we and they."),
    q("___ your brother play football?", ["Does", "Do", "Is", "Are"], "Questions about he, she or it start with Does."),
  ],
  "1-2": [
    q("Look! The baby ___.", ["is sleeping", "sleeps", "sleep", "are sleeping"], "It is happening now, so use is + verb-ing."),
    q("We ___ dinner at the moment.", ["are having", "is having", "have", "has"], "\"At the moment\" tells us it is happening now."),
    q("Choose the correct spelling: run", ["running", "runing", "runeing", "runnning"], "One short vowel and one consonant at the end: double the consonant."),
  ],
  "1-3": [
    q("Yesterday, we ___ our grandparents.", ["visited", "visit", "visits", "visiting"], "\"Yesterday\" is in the past, so use the past form."),
    q("What is the past of \"go\"?", ["went", "goed", "gone to", "goes"], "Go is irregular: go, went."),
    q("She ___ watch TV last night.", ["didn't", "doesn't", "don't", "wasn't"], "Use didn't + the base verb for the past."),
  ],
  "1-4": [
    q("An elephant is ___ than a horse.", ["bigger", "big", "biggest", "more big"], "Short adjectives take -er when we compare two things."),
    q("This is the ___ mountain in the country.", ["highest", "higher", "high", "most high"], "Use the + -est to compare one thing with all the others."),
    q("The film was ___ than the book.", ["more interesting", "interestinger", "most interesting", "interesting"], "Long adjectives take \"more\"."),
  ],
  "2-1": [
    q("\"Bees help flowers grow. They also make honey. We need bees.\" What is the main idea?", ["Bees are useful.", "Honey is sweet.", "Flowers are pretty.", "Bees can fly."], "Every sentence gives a reason why bees are useful."),
    q("\"Sam packs his bag at night. He sets his alarm. He is never late.\" What is the main idea?", ["Sam is organised.", "Sam likes sleeping.", "Sam has a new bag.", "Sam is tired."], "All the details show that he plans ahead."),
    q("What does the main idea tell you?", ["What the text is mostly about", "The longest word", "The writer's age", "How many lines there are"], "Details support the main idea."),
  ],
  "2-2": [
    q("\"The box was so heavy that he couldn't lift it.\" What does \"lift\" mean?", ["pick up", "open", "paint", "lose"], "A heavy box is hard to pick up."),
    q("\"She was thirsty, so she drank a whole bottle of water.\" What does \"thirsty\" mean?", ["needing a drink", "needing sleep", "very happy", "very cold"], "She drank water, so she needed a drink."),
    q("\"The path was narrow. Only one person could walk on it.\" What does \"narrow\" mean?", ["not wide", "very long", "very old", "not clean"], "Only one person fits, so it is not wide."),
  ],
  "2-3": [
    q("\"Lina heard a small sound under the car. It was a cat. She gave it milk.\" Where was the cat?", ["Under the car", "In a tree", "In the kitchen", "On the roof"], "The first sentence says the sound came from under the car."),
    q("\"It started to rain, so Omar ran home.\" Why did Omar run?", ["Because it was raining", "Because he was late", "Because he was hungry", "Because he saw a dog"], "\"So\" shows the result of the rain."),
    q("Put it in order: 1. She planted a seed. 2. A flower opened. 3. She watered it every day.", ["1, 3, 2", "2, 1, 3", "3, 2, 1", "1, 2, 3"], "First plant, then water, and at last the flower opens."),
  ],
  "2-4": [
    q("\"The museum opens at 9 a.m. and closes at 5 p.m. It is closed on Fridays.\" When is it closed all day?", ["On Fridays", "On Sundays", "At 5 p.m.", "At 9 a.m."], "Read the last sentence again."),
    q("\"Tickets are 20 for adults and 10 for children.\" How much for one adult and one child?", ["30", "20", "10", "40"], "20 and 10 make 30."),
    q("\"The trip is on 12 May. Bring lunch and a hat.\" What should you bring?", ["Lunch and a hat", "A book", "A football", "Only water"], "The second sentence lists the things to bring."),
  ],
  "3-1": [
    q("You want to find the library. What do you say?", ["Excuse me, where is the library?", "I like the library.", "The library is big.", "Do you read books?"], "\"Excuse me\" is a polite way to start a question."),
    q("\"Go straight and turn left.\" What do you do after you go straight?", ["Turn left", "Turn right", "Stop", "Go back"], "The second instruction is \"turn left\"."),
    q("The bank is ___ the school and the park.", ["between", "in", "under", "on"], "Between means in the middle of two things."),
  ],
  "3-2": [
    q("A: What time do you get up?  B: ___", ["At six o'clock.", "On Monday.", "In the kitchen.", "By bus."], "\"What time\" asks for a time."),
    q("I ___ breakfast at seven o'clock.", ["have", "do", "go", "play"], "We say \"have breakfast\"."),
    q("First I wash my face, ___ I get dressed.", ["then", "because", "but", "or"], "\"Then\" shows what happens next."),
  ],
  "3-3": [
    q("Which is the most polite?", ["Can I have some juice, please?", "Give me juice.", "I want juice now.", "Juice!"], "\"Can I have\" and \"please\" make it polite."),
    q("Waiter: Anything else?  You: ___", ["No, thank you. That's all.", "I am ten.", "It is raining.", "See you yesterday."], "Say \"That's all\" when you finish your order."),
    q("How ___ is the sandwich?", ["much", "many", "old", "long"], "Use \"How much\" to ask about the price."),
  ],
  "3-4": [
    q("Which sentence gives an opinion?", ["I think chess is fun.", "Chess has 64 squares.", "Two people play chess.", "The board is square."], "\"I think\" starts an opinion."),
    q("A: I think cats are great.  B: ___ I love cats too.", ["I agree.", "I don't think so.", "Never.", "Goodbye."], "B loves cats too, so B agrees."),
    q("I like swimming ___ it keeps me healthy.", ["because", "but", "or", "than"], "\"Because\" gives the reason."),
  ],
  "4-1": [
    q("Which sentence is correct?", ["My name is Ali.", "my name is ali.", "My name is ali", "my Name is Ali."], "Start with a capital letter, use one for names, and end with a full stop."),
    q("Which word always needs a capital letter?", ["Egypt", "city", "school", "river"], "Names of countries start with a capital letter."),
    q("What goes at the end of a question?", ["A question mark", "A full stop", "A comma", "Nothing"], "A question ends with a question mark."),
  ],
  "4-2": [
    q("I was tired, ___ I went to bed.", ["so", "because", "but", "or"], "\"So\" shows the result."),
    q("She likes tea, ___ she doesn't like coffee.", ["but", "so", "because", "or"], "\"But\" joins two different ideas."),
    q("Do you want an apple ___ a banana?", ["or", "but", "so", "because"], "\"Or\" gives a choice."),
  ],
  "4-3": [
    q("How do you start an email to a friend?", ["Hi Sara,", "Goodbye Sara,", "Yours faithfully,", "The end,"], "Start with a greeting and the name."),
    q("Where do you write what the email is about?", ["In the subject line", "After your name", "In the address of your friend", "Nowhere"], "The subject tells the reader the topic."),
    q("Which is a good way to end an email to a friend?", ["See you soon, Adam", "Dear Adam", "To: Adam", "Subject: Adam"], "Close with a friendly line and your name."),
  ],
  "4-4": [
    q("Which sentence describes a place best?", ["The old market has narrow streets and colourful shops.", "The market is nice.", "I went to the market.", "I like it."], "Clear details help the reader see the place."),
    q("There ___ many trees in the park.", ["are", "is", "has", "be"], "Trees is plural, so use \"are\"."),
    q("Which word describes a very quiet place?", ["peaceful", "noisy", "crowded", "busy"], "Peaceful means calm and quiet."),
  ],
};
