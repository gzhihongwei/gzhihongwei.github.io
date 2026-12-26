import React from "react"
import userData from "@constants/data"
import Education from "./Education"
import Experience from "./Experience"
import SelectedPublications from "./SelectedPublications"

export default function Hero({ pubs }) {
  return (
    <div className="grid grid-cols-2 gap-2 max-w-6xl mx-auto">
      <div className="col-span-2 grid gap-4 xl:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] xl:grid-rows-[auto_1fr] xl:gap-x-12 xl:px-4">
        {/* Text container */}
        <div className="order-2 px-10 xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:px-0">
          <h1 className="text-center text-3xl xl:text-4xl font-bold text-gray-700 dark:text-gray-200 my-2">
            {userData.names[0]} ({userData.chineseName})
          </h1>
          {userData.description.map((desc, idx) => (
            <p
              key={idx}
              className="text-m xl:text-xl text-gray-700 mb-4 dark:text-gray-300"
            >
              {desc}
            </p>
          ))}
        </div>
        {/* Image container */}
        <div className="order-1 mx-auto flex max-w-xl items-center xl:col-start-2 xl:row-start-1">
          <div className="text-center justify-center">
            <img
              src={userData.pfp}
              alt={userData.names[0]}
              className="shadow w-1/2 mx-auto"
            />

            <p className="mt-5 px-10 xl:px-0">
              <code>Email: {userData.encodedEmail}</code>
            </p>
          </div>
        </div>

        {/* News container */}
        <div className="order-3 px-10 xl:col-start-2 xl:row-start-2 xl:px-0">
          <h1 className="text-center text-3xl xl:text-4xl font-bold text-gray-700 dark:text-gray-200 my-2">
            News
          </h1>
          <div className="bg-[#F1F1F1] bg-opacity-75 dark:bg-gray-900 border-2 rounded-md overflow-y-scroll h-56">
            <ul className="ml-5 list-disc list-outside">
              {userData.news.map((val, idx) => (
                <li key={idx}>
                  <strong>{val[0]}:</strong> {val[1]}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Selected Publications Container */}
      <div className="order-4 col-span-2 mt-10 px-4 md:px-10 lg:px-20">
        <SelectedPublications pubs={pubs} />
      </div>

      {/* Education container */}
      <div className="order-4 col-span-2 px-10 lg:px-20">
        <h1 className="text-center text-3xl xl:text-4xl font-bold text-gray-700 dark:text-gray-200 my-2">
          Education
        </h1>
        <div className="max-w-6xl mx-auto">
          {userData.education.map((edu, idx) => (
            <Education key={idx} edu={edu} />
          ))}
        </div>
      </div>

      {/* Experience container */}
      <div className="order-5 col-span-2 px-10 lg:px-20">
        <h1 className="text-center text-3xl xl:text-4xl font-bold text-gray-700 dark:text-gray-200 my-2">
          Experience
        </h1>
        <div className="max-w-6xl mx-auto">
          {userData.experience.map((exp, idx) => (
            <Experience key={idx} exp={exp} />
          ))}
        </div>
      </div>

      <section className="order-6 col-span-2 px-10 lg:px-20 mb-4">
        <h2 className="text-center text-3xl xl:text-4xl font-bold text-gray-700 dark:text-gray-200 my-2">
          Honors and Awards
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {userData.awards.map(({ title, detail, image }) => (
            <li key={title} className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
              <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded bg-white p-2">
                <img src={image} alt="" className="max-h-full max-w-full object-contain" />
              </div>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm">{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {[
        ["Academic Service", userData.service],
        ["Teaching", userData.teaching],
      ].map(([title, items]) => (
        <section key={title} className="order-6 col-span-2 px-10 lg:px-20 mb-4">
          <h2 className="text-center text-3xl xl:text-4xl font-bold text-gray-700 dark:text-gray-200 my-2">
            {title}
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-gray-700 dark:text-gray-300">
            {items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}
