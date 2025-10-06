import { useState, useEffect, useRef } from 'react';
import './App.css';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import 'remixicon/fonts/remixicon.css'

function App() {

    const apikey = import.meta.env.VITE_API_Key
   const [question, setQuestion] = useState("");

   const [answer, setAnswer] = useState("");

   const [generatingAnswer, setGeneratingAnswer] = useState(false);

   const [chatHistory, setChatHistory] = useState([])

   const chatContainerRef = useRef(null)

   useEffect(() => {

      if (chatContainerRef.current) {

         chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;

      }

   }, [chatHistory, generateAnswer])

   async function generateAnswer(e) {
  e.preventDefault();

  if (!question.trim()) return;

  if (question.toLowerCase().includes("who are you")) {
    const customAnswer = "I am your chat buddy Deepak";
    setChatHistory(prev => [
      ...prev,
      { type: "question", content: question },
      { type: "answer", content: customAnswer },
    ]);
    setAnswer(customAnswer);
    setQuestion("");
    return; 
  }

  setAnswer("Loading your answer... \n It might take up to 10 seconds");
  setGeneratingAnswer(true);

  const currentQuestion = question;
  setQuestion("");
  setChatHistory(prev => [...prev, { type: "question", content: currentQuestion }]);

  try {
    const response = await axios({
      url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apikey}`,
      method: "post",
      data: {
        contents: [{ parts: [{ text: currentQuestion }] }],
      },
    });

    const aiResponse = response.data.candidates[0].content.parts[0].text;
    setChatHistory(prev => [...prev, { type: "answer", content: aiResponse }]);
    setAnswer(aiResponse);
  } catch (error) {
    console.error(error);
    setAnswer("Sorry - Something went wrong. Please try again!");
  }

  setGeneratingAnswer(false);
}



   return (

      <>

         <div className="fixed inset-0 bgImage">

            <div className="h-full max-w-4xl mx-auto flex flex-col p-3">

               <header className=" py-4">

                  <a href="https://github.com/DeepakSimrodia/chatBuddy"

                     target="_blank"

                     rel="noopener noreferrer"

                     className="block">

                     <h1 className="text-4xl font-bold text-gray-100 hover:text-slate-800 transition-colors">

                        <i class="ri-robot-3-fill "></i>Buddy.

                     </h1>

                  </a>

               </header>



               {/* Scrollable Chat Container - Updated className */}

               <div

                  ref={chatContainerRef}

                  className="flex-1 overflow-y-auto mb-1 rounded-lg bg-gray-300 shadow-2xl p-4 hide-scrollbar"

               >

                  {chatHistory.length === 0 ? (

                     <div className="h-full flex flex-col items-center justify-center text-center p-6">

                        <div className="rounded-xl p-8 max-w-2xl">

                           <h2 className="text-2xl font-bold text-slate-600 mb-4">Welcome to AI Buddy! 👋</h2>

                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">

                              <div className="bg-white p-4 rounded-lg shadow-lg">

                                 <span className="text-blue-500">💡</span> General knowledge

                              </div>

                              <div className="bg-white p-4 rounded-lg shadow-lg">

                                 <span className="text-blue-500">🔧</span> Technical questions

                              </div>

                              <div className="bg-white p-4 rounded-lg shadow-lg">

                                 <span className="text-blue-500">📝</span> Writing assistance

                              </div>

                              <div className="bg-white p-4 rounded-lg shadow-lg">

                                 <span className="text-blue-500">🤔</span> Problem solving

                              </div>

                           </div>

                           <p className="text-gray-500 mt-6 text-sm">

                              Just input your question below and press Enter or click on the button!

                           </p>

                        </div>

                     </div>

                  ) : (

                     <>

                        {chatHistory.map((chat, index) => (

                           <div key={index} className={`mb-4 ${chat.type === 'question' ? 'text-right' : 'text-left'}`}>

                              <div className={`inline-block max-w-[80%] p-3 rounded-lg overflow-auto hide-scrollbar ${chat.type === 'question'

                                    ? 'bg-gray-100 text-gray-800 rounded-br-none'

                                    : 'bg-gray-100 text-gray-800 rounded-bl-none'

                                 }`}>

                                 <ReactMarkdown className="overflow-auto hide-scrollbar">{chat.content}</ReactMarkdown>

                              </div>

                           </div>

                        ))}

                     </>

                  )}

                  {generatingAnswer && (

                     <div className="text-left">

                        <div className="inline-block bg-gray-300 p-3 rounded-lg animate-bounce">

                           Thinking...

                        </div>

                     </div>

                  )}

               </div>



               {/* Fixed Input Form */}

               <form onSubmit={generateAnswer} className="bg-slate-300 rounded-lg shadow-lg p-2">

                  <div className="flex gap-2">

                     <textarea

                        required

                        className="flex-1 border border-gray-300 rounded p-3 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 resize-none"

                        value={question}

                        onChange={(e) => setQuestion(e.target.value)}

                        placeholder="Ask anything..."

                        rows="1"

                        onKeyDown={(e) => {

                           if (e.key === 'Enter' && !e.shiftKey) {

                              e.preventDefault();

                              generateAnswer(e);

                           }

                        }}

                     ></textarea>

                     <button

                        type="submit"

                        className={`px-6 py-2 bg-slate-400 text-white rounded-md hover:bg-slate-600 transition-colors ${generatingAnswer ? 'opacity-50 cursor-not-allowed' : ''

                           }`}

                        disabled={generatingAnswer}

                     >

                        <i class="ri-send-plane-fill"></i>

                     </button>

                  </div>

               </form>

            </div>

         </div>

      </>

   );

}



export default App;