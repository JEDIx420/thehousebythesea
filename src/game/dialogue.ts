import { cozyProgress, type GameState } from "../state/game";
import { FISH, SCENIC_SITES, type ScenicId } from "../data/content";
export interface Choice {
  label: string;
  action: string;
}
export interface Beat {
  speakerId: string;
  expressionId: "neutral" | "happy" | "thoughtful" | "surprised";
  text: string;
}
export interface Dialogue {
  beats: Beat[];
  speaker: string;
  role: string;
  title: string;
  paragraphs: string[];
  choices: Choice[];
}
const close: Choice = { label: "See you soon", action: "close" };
function conversationData(id: string, s: GameState): Omit<Dialogue, "beats"> {
  const cozy = cozyProgress(s);
  if (id.startsWith("scenic-") && Object.hasOwn(SCENIC_SITES, id.slice(7))) {
    const site = id.slice(7) as ScenicId,
      place = SCENIC_SITES[site];
    return {
      speaker: "Rowan",
      role: "NOTES FROM THE COAST",
      title: place.name,
      paragraphs: [
        place.description,
        site === "beacon" && cozy.errands.beacon === "active"
          ? "The dry lantern store has room for Ellis’s wick and wax. A small job, but someone will see the light from home tonight."
          : site === "tide-pools" || site === "shell-arch"
            ? cozy.errands.tideNotes === "active"
              ? "You mark the waterline in Nessa’s notebook. Both the tide pools and the shell arch will help her compare the marks."
              : "You take a moment to remember the waterline. Nessa might have a use for a careful observer."
            : "There is no hurry to leave. You can keep the view without owning any of it.",
      ],
      choices: [
        ...(site === "beacon" && cozy.errands.beacon === "active"
          ? [
              {
                label: "Leave the lantern supplies · 45 coins",
                action: "finish-beacon",
              },
            ]
          : []),
        { label: "Keep exploring", action: "close" },
      ],
    };
  }
  if (id === "cozy-ellis")
    return {
      speaker: "Ellis",
      role: "A LITTLE WORK CLOSE TO HOME",
      title: "A light for the evening",
      paragraphs:
        cozy.errands.beacon === "complete"
          ? [
              "“The keeper found the wick and wax. A steady light is easy to take for granted until you’re the one looking for it.”",
              "“Keep exploring. There are good afternoons above the roofs as well as beyond the harbour.”",
            ]
          : [
              "“The meadow beacon needs a fresh parcel of wick and wax. Follow the LIGHT signs up the ramp west of the post office, then the path through the meadow.”",
              "“Leave it in the dry lantern store by the beacon. Forty-five coins from the maintenance fund. You can fit it around your other work.”",
            ],
      choices: [
        ...(cozy.errands.beacon === "available"
          ? [
              {
                label: "Carry the lantern supplies · 45 coins",
                action: "accept-beacon",
              },
            ]
          : []),
        close,
      ],
    };
  if (id === "cozy-nessa") {
    const done = cozy.errands.tideNotes === "complete",
      surveyed =
        cozy.tideSurvey.includes("tide-pools") &&
        cozy.tideSurvey.includes("shell-arch");
    return {
      speaker: "Nessa",
      role: "KNOWING THE WATER",
      title: "Nessa’s tide notebook",
      paragraphs: done
        ? [
            "“Those two marks tell a clearer story together. I’ll compare them with my own notes before setting the nets.”",
            "“Thank you for looking carefully instead of taking something home. The shore needs that kind of visitor.”",
          ]
        : [
            "“I keep a notebook of the tide. Would you compare the waterline at the pools south of the quay and under the shell arch on the high cliff?”",
            "“Take the quay path south for the pools; the pale road and ramp west of town lead up to the arch. Come back to me with both marks. Sixty coins for the survey, not for gathering shells.”",
            cozy.errands.tideNotes === "active"
              ? `“Your notebook has ${cozy.tideSurvey.length} of the two marks. A careful look at each place is enough.”`
              : "“There’s no rush. The notes can wait until you’re ready for a walk.”",
          ],
      choices: [
        ...(cozy.errands.tideNotes === "available"
          ? [
              {
                label: "Take the tide notebook · 60 coins",
                action: "accept-tide-notes",
              },
            ]
          : cozy.errands.tideNotes === "active" && surveyed
            ? [
                {
                  label: "Share both tide marks · 60 coins",
                  action: "finish-tide-notes",
                },
              ]
            : []),
        close,
      ],
    };
  }
  if (id === "cozy-seller") {
    const status = cozy.errands.marketOrder,
      ready = s.inventory.sardine > 0 && s.inventory.bream > 0;
    return {
      speaker: "Tomas",
      role: "THE SUPPER TABLE",
      title: "Something for the neighbours",
      paragraphs:
        status === "complete"
          ? [
              "“Both fish are wrapped and on their way. That’s supper sorted for two neighbours who’ve had a long day.”",
              "“I still buy ordinary catches whenever you like. No need to turn every fishing trip into a commission.”",
            ]
          : [
              "“A neighbour asked for one silver sardine and one sunlit bream. Bring me both together and the order pays sixty coins.”",
              "“I’ll take just one of each from your creel; anything else stays yours. Or sell your fish normally. This little order is optional.”",
            ],
      choices: [
        ...(status === "available"
          ? [
              {
                label: "Take the supper order · 60 coins",
                action: "accept-market-order",
              },
            ]
          : status === "active" && ready
            ? [
                {
                  label: "Supply one sardine and one bream · 60 coins",
                  action: "finish-market-order",
                },
              ]
            : []),
        close,
      ],
    };
  }
  if (id === "cozy-mira") {
    const ready =
      cozy.sights.includes("quiet-shore") && cozy.sights.includes("quiet-cove");
    return {
      speaker: "Mira",
      role: "HER OWN KIND OF MAP",
      title: cozy.miraReflection
        ? "The places between the work"
        : "A page with room to breathe",
      paragraphs: cozy.miraReflection
        ? [
            "“I drew the quiet places on the back of the harbour sheet. The printer can decide whether they belong. I think they do.”",
            "“Your boat and my work won’t always need the same route. I like knowing we can tell each other what we found.”",
            "“Next time I take an afternoon off, I’ll bring the tea. No grand promises. Just another day we might choose.”",
          ]
        : !s.story.outingComplete
          ? [
              "“The harbour guide is taking shape. I want to leave some room for places people pass without noticing.”",
              "“Let’s make our first crossing when we’re ready. I’ll know better what the next page needs after that.”",
            ]
          : [
              "“The printer asked for busy harbours. I want one quieter page too: the beach north of the post office, and Saltglass’s sheltered cove west of the quay.”",
              "“Walk there in your own time. Tell me what you noticed; I’ll decide what belongs in the drawing. This isn’t a commission, and you don’t owe me a day.”",
              ready
                ? "“You’ve seen both? I’d like to hear which small things stayed with you.”"
                : "“You don’t need to collect anything. Leave the shore as you found it.”",
            ],
      choices: [
        ...(s.story.outingComplete && ready && !cozy.miraReflection
          ? [{ label: "Share the two quiet views", action: "share-sketches" }]
          : []),
        close,
      ],
    };
  }
  if (id === "ellis")
    return {
      speaker: "Ellis",
      role: "HARBOURMASTER",
      title:
        s.delivery === "complete"
          ? "Honest journeys add up"
          : "A parcel across the water",
      paragraphs: [
        "“I remember you sitting on that wall until the boats were little more than specks. You watched them as if they knew a secret.”",
        s.delivery === "available"
          ? "“Nessa at Saltglass needs these net needles. North along the channel, then her east pier. A hundred and twenty coins for the trouble. No hurry: a careful crossing is a good crossing.”"
          : s.delivery === "active"
            ? "“North along the channel to Saltglass, then ease up beside the pier. Nessa is usually working on her nets there. The chart will keep you straight.”"
            : "“Nessa sent word. The needles are already mending nets. Not a bad beginning for a boat you used to dream about.”",
        "“Leave the pier straight ahead before turning her round. She’s a small boat, but she still needs a little sea room.”",
      ],
      choices: [
        ...(s.delivery === "available"
          ? [{ label: "Take the parcel · 120 coins", action: "accept" }]
          : []),
        { label: "Look at the sea chart", action: "chart" },
        close,
      ],
    };
  if (id === "mira") {
    if (!s.story.metMira)
      return {
        speaker: "Mira",
        role: "COASTAL ILLUSTRATOR",
        title: "The shape of an afternoon",
        paragraphs: [
          "“You’re Rowan, aren’t you? Ellis said someone had finally bought the little boat he kept talking about.”",
          "“I’m making an illustrated guide to the working harbours. Not just the pretty bits. The hands mending nets, the cups left on walls, the colours the sea borrows from the shops.”",
          "“Saltglass is next on my list. I’ve promised a printer some finished pages, so I can’t spend every day staring at the water. A terrible arrangement, really.”",
        ],
        choices: [
          { label: "Tell her about the boat", action: "meet" },
          { label: "Another time", action: "close" },
        ],
      };
    if (s.story.outingComplete)
      return {
        speaker: "Mira",
        role: "COASTAL ILLUSTRATOR",
        title: "Something worth returning to",
        paragraphs: [
          "“I’ll make finished pieces from those sketches tomorrow. The printer wants tidy edges. I’m keeping a little of the wind in them.”",
          "“Thank you for taking me. I liked that we didn’t have to make the afternoon into anything grand.”",
          "“There’s a small beachfront plot north of the post office. I sometimes draw from the bench. Go and have a look. A dream feels different once you know where the window might face.”",
        ],
        choices: [
          { label: "I’ll take a look at the plot", action: "plot-hint" },
          close,
        ],
      };
    if (
      s.story.outingInvited &&
      s.story.outingVisitedSaltglass &&
      s.player.island === "havenport"
    )
      return {
        speaker: "Mira",
        role: "BACK IN HAVENPORT",
        title: "The things we noticed",
        paragraphs: [
          "“The crossing looked different on the way home. Same water, different light. I’m glad we didn’t rush it.”",
          "“I’ve a page full of ropes and crooked roofs, and one very uncooperative gull. You made a good travelling companion, Rowan.”",
          "“Next time, I’ll choose the stopping place. There are things I want to draw beyond the harbour too.”",
        ],
        choices: [
          { label: "Share the memory of the crossing", action: "memory" },
          { label: "Let her finish her sketches", action: "close" },
        ],
      };
    if (s.story.outingInvited)
      return {
        speaker: "Mira",
        role: "A SHARED CROSSING",
        title: "A little room for a sketchbook",
        paragraphs: [
          "“I’ll bring my sketchbook down to the pier. Give me a moment to gather the pages; they have a habit of going everywhere.”",
          "“You can take care of your delivery. I’ll work from the boat while we’re at Saltglass. A view doesn’t need to be far away to be new.”",
        ],
        choices: [{ label: "Meet you by the boat", action: "close" }],
      };
    return {
      speaker: "Mira",
      role: "COASTAL ILLUSTRATOR",
      title: "Sea-glass sketches",
      paragraphs: [
        "“A boat of your own. That must feel like a very large door opening.”",
        "“I’ve finished enough work for today. If you’re crossing to Saltglass, I’d like to come. I’ll bring my own tea and try not to lose any pencils overboard.”",
        "“And if you’d rather make the first voyage alone, that’s all right. There will be other afternoons.”",
      ],
      choices: [
        { label: "Invite Mira to Saltglass", action: "invite" },
        { label: "Maybe another afternoon", action: "close" },
      ],
    };
  }
  if (id === "nessa")
    return {
      speaker: "Nessa",
      role: "SALTGLASS FISHER",
      title:
        s.delivery === "active" ? "The useful things" : "Welcome to Saltglass",
      paragraphs: [
        s.delivery === "active"
          ? "“Net needles! Ellis said he’d find someone coming this way. The old ones were worn almost smooth. A little parcel can keep half a village working.”"
          : s.delivery === "complete"
            ? "“Your parcel’s safely stowed. Thank you again. The harbour book has your payment; there’s no need to carry anything back.”"
            : "“Follow the pale path uphill when you’ve a moment. The shell arch looks as if someone meant to build it. Water did all that carving, without a single plan.”",
        "“You can fish from the pier or a stopped boat. Wait for the float to dip, then Space while the line is lively. F puts the rod away. A missed bite is only a missed bite.”",
        `“Silver sardines bring ${FISH.sardine.price} coins; sunlit bream ${FISH.bream.price}. Keep what you fancy for supper, or I’ll buy your catch.”`,
      ],
      choices: [
        ...(s.delivery === "active"
          ? [{ label: "Hand over the parcel", action: "deliver" }]
          : []),
        { label: "Sell my catch", action: "sell" },
        { label: "Ask about the shell arch", action: "arch-hint" },
        close,
      ],
    };
  return {
    speaker: "Tomas",
    role: "HAVENPORT FISH MARKET",
    title: "Fresh from the water",
    paragraphs: [
      "“A fish caught on your own boat tastes different. Or so everyone tells me while asking a better price.”",
      "“Sardines are eighteen, bream thirty-two. Nothing wasted, no mystery. Bring them back when you’re ready.”",
      "“Some people save for something big. Some save because a little spare money makes tomorrow kinder. Both are a decent reason to start.”",
    ],
    choices: [{ label: "Sell my catch", action: "sell" }, close],
  };
}

export function conversation(id: string, s: GameState): Dialogue {
  const d = conversationData(id, s),
    speakerId = id.startsWith("scenic-")
      ? "rowan"
      : ((
          {
            "cozy-ellis": "ellis",
            "cozy-nessa": "nessa",
            "cozy-seller": "tomas",
            "cozy-mira": "mira",
            seller: "tomas",
          } as Record<string, string>
        )[id] ?? id);
  const extra = (
    {
      ellis: { label: "Any work around Havenport?", action: "work-ellis" },
      nessa: { label: "Ask about the tide notebook", action: "work-nessa" },
      seller: { label: "Ask about the supper order", action: "work-seller" },
      mira: { label: "Ask about her next page", action: "work-mira" },
    } as Record<string, Choice>
  )[id];
  if (extra && (id !== "mira" || s.story.metMira))
    d.choices = [...d.choices, extra];
  const expressions: Beat["expressionId"][] =
    id === "mira"
      ? s.story.outingVisitedSaltglass
        ? ["happy", "thoughtful", "happy"]
        : ["neutral", "thoughtful", "happy"]
      : ["neutral", "thoughtful", "happy"];
  const beats: Beat[] = d.paragraphs.map((text, i) => ({
    speakerId,
    expressionId: expressions[i % expressions.length],
    text,
  }));
  if (id === "mira" && !s.story.metMira)
    beats.splice(1, 0, {
      speakerId: "rowan",
      expressionId: "happy",
      text: "“I used to know every scratch on her hull from the quay. It feels strange to have the key in my pocket now.”",
    });
  if (id === "ellis" && s.delivery === "available")
    beats.splice(2, 0, {
      speakerId: "rowan",
      expressionId: "happy",
      text: "“Net needles, the north channel, and no hurry. I think I can make a good first day of that.”",
    });
  return { ...d, beats };
}
