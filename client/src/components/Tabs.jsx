import { Tab } from "@headlessui/react";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function Tabs({ tabs, setSelected, children }) {
  return (
    <div className='w-full px-1 sm:px-0'>
      <Tab.Group>
        <Tab.List className='flex flex-wrap gap-3 rounded-xl p-1 dark:bg-[#0b1220]/80 dark:border dark:border-[#334155]'>
          {tabs.map((tab, index) => (
            <Tab
              key={tab.title}
              onClick={() => setSelected(index)}
              className={({ selected }) =>
                classNames(
                  "w-fit flex items-center outline-none gap-2 px-3 py-2.5 text-base font-medium leading-5 surface-soft transition-all duration-200",

                  selected
                    ? "text-blue-700 dark:text-slate-100 dark:bg-[#1e293b] border-b-2 border-blue-600"
                    : "text-gray-800 dark:text-slate-300 dark:bg-[#0f172a] hover:text-blue-800 dark:hover:text-cyan-300"
                )
              }
            >
              {tab.icon}
              <span>{tab.title}</span>
            </Tab>
          ))}
        </Tab.List>
        <Tab.Panels className='w-full mt-2'>{children}</Tab.Panels>
      </Tab.Group>
    </div>
  );
}
