# AI Teacher Voice Agent: Psychology Research Notes

These notes list research papers on the psychology side of the AI Teacher voice agent. Each section gives one idea and what the papers found. It then says how the idea can shape the product. The last section maps each idea to the requirement IDs in `requirements.md`.

Paper titles are copied exactly as published. So some titles contain commas or dashes.

Search date: 21-11-2026. Source: the Consensus paper search.

## 1. Learning by teaching (the protégé effect)

**Idea.** A student learns more when they teach someone else. The protégé effect means a student works harder to learn for a "pupil" than for themselves. A teachable agent is a computer character that the student teaches.

**What the research found.**

- In Betty's Brain, students in grades 5 and 8 taught a computer character. They spent more time on learning tasks and learned more. The effect was strongest for weaker students. Teaching the agent also protected the students from the bad feeling of failure. [1]
- Students who taught Betty's Brain did better than students who were taught by the agent. The gap stayed in a later transfer test. [2]
- An LLM knows too much to be a good "pupil". So Jin et al. limited the LLM's knowledge with a prompt pipeline. The agent asked "why" and "how" questions. This led to richer conversations (effect size 0.71). [3]
- Teaching ChatGPT improved knowledge and self-regulated learning in programming students. [4]
- A generative AI teachable agent for middle school maths gave larger knowledge gains than a control group. The study had 320 students. [5]
- With SimStudent the quality of the student's explanations predicted how much the student learned. So the student needs help on how to teach. [6]

**How to use it in the AI Teacher.**

- Add a "Teach Podi" mode after the lesson. The agent plays a younger student who makes a common mistake. The student must explain the rule in Sinhala.
- Limit what the agent knows in this mode. It must not fix its own mistake. It asks "Why?" until the student explains the rule.
- Give the student hints on how to explain. This follows the SimStudent finding.

## 2. Teaching in the mother tongue

**Idea.** A learner already understands grammar through their first language. So the first language can support a second language.

**What the research found.**

- Butzkamm argues that the mother tongue is the greatest asset a learner brings to a foreign language class. It gives an intuitive sense of grammar. [7]
- Elementary students who were taught English through their mother tongue scored much higher in a post-test than a control group. [8]
- Primary school teachers used the first language mainly to explain grammar and new words. They also used it to give feedback and build trust. [9]

**How to use it in the AI Teacher.** This supports the main design choice. The agent explains each rule in Sinhala and gives examples in English (FR-011 and FR-012). It also supports Sinhala buttons and menus (NFR-003).

## 3. Speaking anxiety

**Idea.** Many learners feel nervous when they speak a foreign language. They fear mistakes and the judgement of others. An AI partner does not judge. So it may lower this fear.

**What the research found.**

- Elementary EFL learners who talked with a generative AI chatbot improved their speaking more than a normal class. They said the chatbot made them feel more confident and less nervous. [10]
- A chatbot with voice and a human-like avatar lowered speaking anxiety. It also raised the students' willingness to talk. [11]
- Adults saw a voice chatbot as a "non-threatening" partner. Their confidence went up. [12]
- Not all studies agree. In one study the chatbot made anxiety slightly worse. [13] In another study practice with classmates lowered anxiety more than the chatbot. [14]

**How to use it in the AI Teacher.** A student can practise at home with no classmates listening. The agent must stay patient and kind. It must never mark an unclear answer as wrong (FR-030). The pilot survey should measure anxiety before and after. This checks the mixed results above.

## 4. Corrective feedback

**Idea.** Corrective feedback is how a teacher responds to a mistake. A recast repeats the sentence in the correct form. Explicit feedback names the error and explains the rule.

**What the research found.**

- A meta-analysis of 33 studies found a medium overall effect for corrective feedback. The effect lasted over time. [15]
- Explicit feedback with a short rule explanation beat recasts for the English past tense. [16]
- Explicit correction worked well for learners at all levels. Recasts helped only the stronger learners. [17]

**How to use it in the AI Teacher.** Most students are weak to average in English. So the agent should give explicit feedback with a short rule in Sinhala (FR-028). It should first give a hint and a second chance (FR-032). Then it gives the correct answer.

## 5. Praise and mindset

**Idea.** Process praise is about effort and strategy ("You checked the verb carefully"). Person praise is about ability ("You are so clever"). They affect motivation in different ways.

**What the research found.**

- Fifth graders praised for intelligence gave up sooner after a failure than children praised for effort. They also enjoyed the task less. [18]
- Person praise and person criticism made children more "helpless" after a setback. Process praise did not. [19]
- Praise helps when it is sincere and points to causes the child can control. It should not compare the child with others. [20]

**How to use it in the AI Teacher.** FR-029 asks for one short sentence of praise. The prompt should tell the agent to praise the method or the effort. It should not call the student "clever" or "smart". The agent should not compare students.

## 6. Retrieval practice and spaced review

**Idea.** Retrieval practice means a learner recalls the answer from memory. A quiz is one example. Spaced practice means a learner reviews a topic again after a gap of days.

**What the research found.**

- A review of 222 classroom studies found that quizzes raise achievement by a medium amount (g = 0.50). Feedback after the quiz makes the effect larger. [21]
- Retrieval practice helped across many school levels and subjects. Most effects were medium or large. [22]
- Dunlosky et al. give practical tips for practice tests and spaced practice in class. [23]

**How to use it in the AI Teacher.** The spoken quiz after each lesson is retrieval practice (FR-024 to FR-031). The short review of the last weak topic adds spaced practice (FR-038). The "Practise again" label (FR-036) brings a student back to a weak topic.

## 7. Cognitive load and voice with text

**Idea.** Working memory is small. A lesson should not give the learner too much at once.

**What the research found.**

- Mayer lists research-based design principles. Segmenting means short parts (d = 0.70). Personalization means a friendly conversational style (d = 0.79). A human voice also helps (d = 0.74). [24]
- Spoken words with written text helped learners with low prior knowledge more than speech alone. Key words on screen worked better than the full text. [25]
- An overview of 29 reviews found that captions help second-language learners the most. [26]

**How to use it in the AI Teacher.**

- Keep agent turns short and check understanding often (NFR-004).
- Show each English example as text while the agent speaks it (FR-013). Also highlight the key word such as the verb.
- Show the student's question as text (FR-023).

## 8. Children's trust in AI

**Idea.** Children often see a voice agent as a person. They may trust it too much or share private details with it.

**What the research found.**

- Younger children gave a voice assistant more mental and social qualities than older children. So they may share personal information more easily. [27]
- Children trusted a voice assistant more for facts as they grew older. They trusted a human more for personal matters. [28]
- Most children aged 6-11 thought a smart speaker was smarter than it is. They did not understand its data privacy. [29]
- A 2026 scoping review found no proof that conversational AI can replace human relationships for children. It supports supervised use as an extra tool only. [30]

**How to use it in the AI Teacher.**

- The agent says that it is an AI at the start of each session.
- The agent says when it is not sure. It suggests asking a teacher (FR-022).
- The agent stays on grammar and does not act as a friend (FR-021).
- The agent does not ask for personal details. The app stores no voice recordings.
- Phase 2 and Phase 3 add teachers and parents. This keeps a human in the loop.

## 9. Map to the requirements

| Idea | Requirement IDs | Change needed |
| --- | --- | --- |
| Learning by teaching | None yet | Add a "Teach Podi" mode as a new Should requirement |
| Mother tongue | FR-011 and FR-012 and NFR-003 | None |
| Speaking anxiety | FR-030 and NFR-005 | Add an anxiety question to the pilot survey |
| Corrective feedback | FR-028 and FR-032 | Explain the rule in the feedback |
| Process praise | FR-029 | Add a praise rule to the system prompt |
| Retrieval and spacing | FR-024 to FR-031 and FR-036 and FR-038 | None |
| Cognitive load | NFR-004 and FR-013 and FR-023 | Highlight key words in examples |
| Children's trust | FR-021 and FR-022 | Add an "I am an AI" line at the start |

## References

1. [Teachable Agents and the Protégé Effect: Increasing the Effort Towards Learning](https://consensus.app/papers/details/w:0c4ec043-4161-424e-aa16-6be221500a22/?utm_source=claude_desktop) (Chase et al., 2009, 390 citations)
2. [Designing Learning by Teaching Agents: The Betty's Brain System](https://consensus.app/papers/details/w:5d2fbed6-9658-43be-8052-026041a1d050/?utm_source=claude_desktop) (Leelawong et al., 2008, International Journal of Artificial Intelligence in Education, 409 citations)
3. [Teach AI How to Code: Using Large Language Models as Teachable Agents for Programming Education](https://consensus.app/papers/details/w:f8e2fe72-01a4-4de5-a31b-1e79e476f129/?utm_source=claude_desktop) (Jin et al., 2024, CHI Conference, 202 citations)
4. [Learning by teaching with ChatGPT: The effect of teachable ChatGPT agent on programming education](https://consensus.app/papers/details/w:61dc7847-9917-40f6-af27-2f6f49b12ac1/?utm_source=claude_desktop) (Chen et al., 2025, British Journal of Educational Technology, 86 citations)
5. [Development of a generative AI-powered teachable agent for middle school mathematics learning: A design-based research study](https://consensus.app/papers/details/w:3b40a78e-7f5d-468c-ad4e-048f82058d99/?utm_source=claude_desktop) (Xing et al., 2025, British Journal of Educational Technology, 85 citations)
6. [Cognitive anatomy of tutor learning: Lessons learned with SimStudent](https://consensus.app/papers/details/w:3fbbe319-9ee9-45a8-add6-0659002ea14b/?utm_source=claude_desktop) (Matsuda et al., 2013, Journal of Educational Psychology, 97 citations)
7. [We only learn language once. The role of the mother tongue in FL classrooms: death of a dogma](https://consensus.app/papers/details/w:22e08e23-f741-46aa-8be5-a7c4a2ceb8b9/?utm_source=claude_desktop) (Butzkamm, 2003, Language Learning Journal, 517 citations)
8. [Mother Tongue-Based Instruction: Effects on Learners' Performance](https://consensus.app/papers/details/w:8af31b1c-ab7e-41b2-b0b7-19336f80a49e/?utm_source=claude_desktop) (Bularon, 2025, 16 citations)
9. [The Influence of Mother Tongue in Second Language Learning in Primary School](https://consensus.app/papers/details/w:c06731ff-cb28-407d-8c44-1cec1937b94c/?utm_source=claude_desktop) (Phindane, 2020, 12 citations)
10. [Improving elementary EFL speaking skills with generative AI chatbots: Exploring individual and paired interactions](https://consensus.app/papers/details/w:3364910f-58d2-430d-9153-687ff170b17c/?utm_source=claude_desktop) (Tai et al., 2024, Computers & Education, 353 citations)
11. [The impact of different conversational generative AI chatbots on EFL learners: An analysis of willingness to communicate, foreign language speaking anxiety, and self-perceived communicative competence](https://consensus.app/papers/details/w:4aa12bf3-9100-4870-9549-65fc9384e0cf/?utm_source=claude_desktop) (Wang et al., 2024, System, 349 citations)
12. [Can Home Use of Speech-Enabled Artificial Intelligence Mitigate Foreign Language Anxiety – Investigation of a Concept](https://consensus.app/papers/details/w:f401f599-c226-438d-aad6-86b252005456/?utm_source=claude_desktop) (Bao, 2019, Arab World English Journal, 89 citations)
13. [Effects of artificial intelligence on English speaking anxiety and speaking performance: A case study](https://consensus.app/papers/details/w:89d27ae6-660b-434d-b0d2-e6cde4784a82/?utm_source=claude_desktop) (El Shazly, 2021, Expert Systems, 443 citations)
14. [A comparison of the effects of AI-based chatbots and peer interactions on speaking anxiety among EFL learners](https://consensus.app/papers/details/w:5c9917ac-43b9-451e-959d-5c7d61bbf5f1/?utm_source=claude_desktop) (Ballıdağ et al., 2025, 39 citations)
15. [The Effectiveness of Corrective Feedback in SLA: A Meta-Analysis](https://consensus.app/papers/details/w:ea38c377-18c1-4688-aa46-91380cbda28d/?utm_source=claude_desktop) (Li, 2010, Language Learning, 1182 citations)
16. [Implicit and Explicit Corrective Feedback and the Acquisition of L2 Grammar](https://consensus.app/papers/details/w:e651b937-cea4-424e-8438-205bcbc3baef/?utm_source=claude_desktop) (Ellis et al., 2006, Studies in Second Language Acquisition, 1395 citations)
17. [Associations Between L2 Proficiency and Efficacy of Corrective Feedback Types](https://consensus.app/papers/details/w:57bbc6b6-7643-42a2-aa5b-02a7af3a9637/?utm_source=claude_desktop) (Sato, 2022, The Journal of AsiaTEFL, 4 citations)
18. [Praise for intelligence can undermine children's motivation and performance](https://consensus.app/papers/details/w:51292c2d-649b-41b0-8836-ea23a86735b5/?utm_source=claude_desktop) (Mueller and Dweck, 1998, Journal of Personality and Social Psychology, 2305 citations)
19. [Person versus process praise and criticism: Implications for contingent self-worth and coping](https://consensus.app/papers/details/w:37699074-a5b9-4ebf-ae48-25db98979313/?utm_source=claude_desktop) (Kamins and Dweck, 1999, Developmental Psychology, 1043 citations)
20. [The effects of praise on children's intrinsic motivation: A review and synthesis](https://consensus.app/papers/details/w:f3ed829e-4cec-4803-8337-2826176f151d/?utm_source=claude_desktop) (Henderlong and Lepper, 2002, Psychological Bulletin, 913 citations)
21. [Testing (quizzing) boosts classroom learning: A systematic and meta-analytic review](https://consensus.app/papers/details/w:0707b1d3-6e30-475c-82b4-35e4981bebb2/?utm_source=claude_desktop) (Yang et al., 2021, Psychological Bulletin, 471 citations)
22. [Retrieval Practice Consistently Benefits Student Learning: a Systematic Review of Applied Research in Schools and Classrooms](https://consensus.app/papers/details/w:d75ede03-68ab-4a33-86db-d4049f68e80c/?utm_source=claude_desktop) (Agarwal et al., 2021, Educational Psychology Review, 375 citations)
23. [Practice tests, spaced practice, and successive relearning: Tips for classroom use and for guiding students' learning](https://consensus.app/papers/details/w:dab247e0-b847-4238-a212-48a66a7914b9/?utm_source=claude_desktop) (Dunlosky et al., 2015, 115 citations)
24. [Using multimedia for e-learning](https://consensus.app/papers/details/w:7ad611a7-9643-4995-815a-f7722426f8e5/?utm_source=claude_desktop) (Mayer, 2017, Journal of Computer Assisted Learning, 1162 citations)
25. [Verbal redundancy in multimedia learning environments: A meta-analysis](https://consensus.app/papers/details/w:78752813-706d-4f5a-83e0-0cedeee38c3c/?utm_source=claude_desktop) (Adesope and Nesbit, 2012, Journal of Educational Psychology, 206 citations)
26. [Multimedia Design for Learning: An Overview of Reviews With Meta-Meta-Analysis](https://consensus.app/papers/details/w:417099fa-96af-43ff-9bbc-3515893de32c/?utm_source=claude_desktop) (Noetel et al., 2021, Review of Educational Research, 304 citations)
27. [Children's mental, social, and moral attributions toward a familiar digital voice assistant](https://consensus.app/papers/details/w:4c5cb4d3-6b0f-46cc-92bc-50af13d00460/?utm_source=claude_desktop) (Girouard-Hallam et al., 2021, 58 citations)
28. [Children's trust in and learning from voice assistants](https://consensus.app/papers/details/w:d8b8b26c-b7d5-44a1-b11b-e4bdfe873687/?utm_source=claude_desktop) (Girouard-Hallam and Danovitch, 2022, Developmental Psychology, 78 citations)
29. [Alexa doesn't have that many feelings: Children's understanding of AI through interactions with smart speakers in their homes](https://consensus.app/papers/details/w:b9c62946-8296-4de8-bd46-9c3d6c868ee5/?utm_source=claude_desktop) (Andries and Robertson, 2023, 126 citations)
30. [Conversational artificial intelligence and children's social-emotional development: a scoping review](https://consensus.app/papers/details/w:5f97785b-3b29-4d91-8293-c0c088ad1f93/?utm_source=claude_desktop) (Bhatt et al., 2026, European Journal of Pediatrics)
