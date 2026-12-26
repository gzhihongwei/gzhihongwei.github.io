import React from "react"

export default function Education({ edu }) {
    return (
      <div className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-2 gap-y-1 md:grid-cols-[4rem_minmax(0,1fr)_10rem] md:gap-x-3 [&:not(:last-child)]:mb-[2em]">
        <div className="w-full max-w-16 self-start md:mx-auto">
          <img src={edu.image} alt="" className="max-h-16 w-full object-contain" />
        </div>
        <div className="min-w-0 md:my-auto">
          <h1 className="font-bold text-xl text-gray-700 dark:text-gray-200">
            {edu.institution}
          </h1>
          <h2 className="font-bold italic text-lg text-gray-700 dark:text-gray-200 whitespace-pre-line">
            {edu.department}
          </h2>
          <p className="text-gray-500 dark:text-gray-300 whitespace-pre-line">
            {edu.degree}
          </p>
        </div>
        <div className="col-start-2 md:col-start-3 md:my-auto md:pl-3">
          <p className="text-gray-500 dark:text-gray-300">{edu.date}</p>
        </div>
      </div>
    )
}
