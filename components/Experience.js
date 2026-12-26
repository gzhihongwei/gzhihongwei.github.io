import React from "react"

export default function Experience({ exp }) {
    return (
      <div className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-2 gap-y-1 md:grid-cols-[4rem_minmax(0,1fr)_10rem] md:gap-x-3 mb-[2em]">
        <div className="w-full max-w-16 self-start md:mx-auto">
          <img src={exp.image} alt="" className="max-h-16 w-full object-contain" />
        </div>
        <div className="min-w-0 md:my-auto">
          <h1 className="font-bold text-xl text-gray-700 dark:text-gray-200">
            {exp.institution}
          </h1>
          <h2 className="font-bold italic text-lg text-gray-700 dark:text-gray-200 whitespace-pre-line">
            {exp.title}
          </h2>
        </div>
        <div className="col-start-2 md:col-start-3 md:my-auto md:pl-3">
          <p className="text-gray-500 dark:text-gray-300">{exp.date}</p>
        </div>
      </div>
    )
}
