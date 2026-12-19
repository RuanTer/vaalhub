import { useState } from 'react';
import Modal from '../../components/ui/Modal';
import { townHistories } from '../../data/townHistories';
import TownDynamicContent from '../../components/TownDynamicContent';
import TownBusinessStrip from '../../components/TownBusinessStrip';

const Sasolburg = () => {
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const history = townHistories.sasolburg;

  return (
    <div>
      <TownBusinessStrip townName="Sasolburg" townSlug="sasolburg" />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-extrabold mb-4">About Sasolburg</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Article Content */}
          <div className="lg:col-span-2">
            <div className="article-content max-w-none">
              <section className="mb-4 card p-5">
                <h2 className="text-xl font-bold mb-3">Overview</h2>
                <p>
                  Sasolburg is a planned industrial town developed around the Sasol chemical plants. Although located in the Free State, it is economically and socially integrated into the Vaal Triangle.
                </p>
              </section>

              <section className="mb-4 card p-5">
                <h2 className="text-xl font-bold mb-3">Historical Background</h2>
                <p>
                  Established in the 1950s, Sasolburg was built to support the country's synthetic fuel and chemical industries. Its planning prioritised infrastructure, residential comfort, and business efficiency.
                </p>
                <p>
                  The town's development was closely tied to the establishment of Sasol (South African Synthetic Oil Limited), which pioneered the production of synthetic fuels and chemicals from coal.
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => setIsHistoryModalOpen(true)}
                    className="px-4 py-2 bg-vaal-orange-500 text-white rounded-md hover:bg-vaal-orange-600 transition-colors text-sm font-medium"
                  >
                    View More History
                  </button>
                </div>
              </section>

              <section className="mb-12 bg-gray-50 p-6 rounded-lg">
                <h2 className="text-xl font-bold mb-3">Location</h2>
                <p>
                  While technically in the Free State province, Sasolburg forms an integral part of the Vaal Triangle economic region. It is connected to Vanderbijlpark and Vereeniging via major road networks along the Vaal River.
                </p>
              </section>

              <section className="mb-4 card p-5">
                <h2 className="text-xl font-bold mb-3">Things to Do in Sasolburg</h2>
                <h3 className="text-2xl font-bold mb-4">Riverfront Leisure</h3>
                <p>The Vaal River provides numerous recreational opportunities:</p>
                <ul>
                  <li>Riverfront leisure and boating activities</li>
                  <li>Fishing and water sports</li>
                  <li>Scenic river walks and picnic spots</li>
                  <li>Nature-based relaxation along the Vaal River</li>
                </ul>

                <h3 className="text-2xl font-bold mb-4 mt-6">Sports & Recreation</h3>
                <ul>
                  <li>Golf courses and sports clubs</li>
                  <li>Community sports facilities</li>
                  <li>Fitness centers and recreational areas</li>
                </ul>

                <h3 className="text-2xl font-bold mb-4 mt-6">Conferences & Corporate Travel</h3>
                <p>
                  Sasolburg's corporate presence makes it a destination for:
                </p>
                <ul>
                  <li>Business conferences and meetings</li>
                  <li>Corporate training and events</li>
                  <li>Industrial tours and educational visits</li>
                </ul>
              </section>

              <section className="mb-4 card p-5">
                <h2 className="text-xl font-bold mb-3">Restaurants & Dining</h2>
                <p>Sasolburg offers a range of dining options:</p>
                <ul>
                  <li>River-facing restaurants with scenic views</li>
                  <li>Hotel dining venues</li>
                  <li>Family grills and cafés</li>
                  <li>Independent eateries serving residents and business travellers</li>
                </ul>
              </section>

              <section className="mb-12 bg-vaal-orange-50 p-6 rounded-lg">
                <h2 className="text-xl font-bold mb-3">Local Businesses & Economy</h2>
                <p>Sasolburg's economy is built around several key sectors:</p>
                <ul>
                  <li><strong>Chemical and engineering services:</strong> Supporting the petrochemical industry</li>
                  <li><strong>Logistics and transport:</strong> Moving goods and materials</li>
                  <li><strong>Safety and industrial supply:</strong> Providing equipment and services to industry</li>
                  <li><strong>Environmental and training services:</strong> Supporting sustainable practices and skills development</li>
                </ul>
              </section>

              <section className="mb-4 card p-5">
                <h2 className="text-xl font-bold mb-3">Living in Sasolburg</h2>
                <p>Residents of Sasolburg benefit from:</p>
                <ul>
                  <li><strong>Well-planned suburbs:</strong> Organized residential areas with good infrastructure</li>
                  <li><strong>Strong infrastructure:</strong> Reliable services and amenities</li>
                  <li><strong>Corporate housing options:</strong> Accommodation for industry employees</li>
                  <li><strong>Proximity to Vanderbijlpark and Vereeniging:</strong> Easy access to additional services and amenities</li>
                </ul>

                <h3 className="text-2xl font-bold mb-4 mt-6">Transport & Accessibility</h3>
                <ul>
                  <li>Direct road connections to the Vaal Triangle towns</li>
                  <li>Easy access to the N1 highway</li>
                  <li>Well-maintained internal road network</li>
                </ul>
              </section>

              <section className="mb-4 card p-5">
                <h2 className="text-xl font-bold mb-3">Why Sasolburg Matters</h2>
                <p>
                  Sasolburg represents a significant part of South Africa's industrial heritage and economic strength. As a planned industrial town, it demonstrates the relationship between industry, community, and regional development.
                </p>
                <p>
                  Its integration with the Vaal Triangle makes it an essential part of the region's economic ecosystem, contributing to employment, innovation, and community life across municipal boundaries.
                </p>
              </section>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-28 space-y-6">
            <div className="card p-5">
              <h3 className="text-xl font-bold mb-4">Quick Facts</h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-semibold text-gray-700">Location</dt>
                  <dd className="text-gray-600">Free State (Vaal Triangle region)</dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-700">Founded</dt>
                  <dd className="text-gray-600">1950s</dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-700">Key Features</dt>
                  <dd className="text-gray-600">Sasol Petrochemicals, Vaal River, Planned Town</dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-700">Industry</dt>
                  <dd className="text-gray-600">Petrochemicals, Manufacturing, Engineering</dd>
                </div>
              </dl>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="font-semibold mb-3">Explore More</h4>
                <div className="space-y-2">
                  <a href="/businesses?location=Sasolburg" className="block font-semibold text-vaal-orange-700">All Sasolburg businesses</a>
                  <a href="/businesses/services/plumber/sasolburg" className="block font-semibold text-vaal-orange-700">Plumbers in Sasolburg</a>
                  <a href="/businesses/services/electrician/sasolburg" className="block font-semibold text-vaal-orange-700">Electricians in Sasolburg</a>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>

      <TownDynamicContent townName="Sasolburg" townSlug="sasolburg" province="Free State" />

      {/* History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={history.title}
      >
        <div className="max-w-none">
          {history.sections.map((section, index) => (
            <div key={index} className="mb-6">
              <h3 className="text-xl font-bold mb-3">{section.heading}</h3>
              <p className="text-gray-700 whitespace-pre-line">{section.content}</p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default Sasolburg;
